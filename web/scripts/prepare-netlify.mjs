import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Authorize the exact inline bootstrap scripts in this static Next.js export.
// One policy covers deep links, directory indexes and the custom 404.
export function securityHeaders(directory, preview) {
  const hashes = new Set();

  for (const file of readdirSync(directory, { recursive: true })) {
    if (!file.endsWith(".html")) {
      continue;
    }

    const html = readFileSync(join(directory, file), "utf8");

    for (const [, code] of html.matchAll(
      /<script\b[^>]*>([\s\S]*?)<\/script>/gi,
    )) {
      if (!code) {
        continue;
      }

      const hash = createHash("sha256")
        .update(code.replace(/\r\n?/g, "\n"))
        .digest("base64");

      hashes.add(`'sha256-${hash}'`);
    }
  }

  if (!hashes.size) {
    throw new Error("Missing exported Next.js scripts.");
  }

  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "frame-src https://www.google.com",
    "form-action 'self'",
    "connect-src 'self'",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    `script-src 'self' ${[...hashes].join(" ")}`,
  ];

  return [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  X-Frame-Options: DENY",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    `  Content-Security-Policy: ${policy.join("; ")}`,
    ...(preview ? ["  X-Robots-Tag: noindex, nofollow"] : []),
    "",
  ].join("\n");
}

export function prepareNetlify(directory, env) {
  const preview = (env.SITE_RELEASE || "preview") === "preview";
  const mode = env.CONTACT_MODE || "off";

  if (
    !preview &&
    (env.SITE_RELEASE !== "public" || env.CONTEXT !== "production")
  ) {
    throw new Error("Only a production deploy can publish an approved site.");
  }

  if (env.NETLIFY_FORM_TEST === "true") {
    throw new Error("Remove the old NETLIFY_FORM_TEST flag before deploying.");
  }

  if (
    (preview && !["off", "test"].includes(mode)) ||
    (!preview && mode !== "live") ||
    (mode !== "off" && env.CONTEXT !== "production")
  ) {
    throw new Error(
      "Invalid contact mode for this deploy context and release.",
    );
  }

  for (const file of ["index.html", "404.html", "contact/index.html"]) {
    if (!existsSync(join(directory, file))) {
      throw new Error(`Missing ${file}`);
    }
  }

  const definition = join(directory, "contact-definition.html");

  if (existsSync(definition))
    throw new Error("Rebuild from a fresh export before preparing Netlify.");

  if (mode !== "off") {
    const template = readFileSync(
      new URL("./contact-definition.html", import.meta.url),
      "utf8",
    );

    writeFileSync(
      definition,
      template.replace("FORM_NAME", "fairanchor-" + mode),
    );
  }

  writeFileSync(
    join(directory, "_headers"),
    securityHeaders(directory, preview),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  prepareNetlify(
    fileURLToPath(new URL("../out/", import.meta.url)),
    process.env,
  );

  console.log("Prepared Netlify export and response headers.");
}
