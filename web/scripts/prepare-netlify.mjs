import { createHash } from "node:crypto";

import {
  copyFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import site from "../config/site.json" with { type: "json" };

// Authorize the exact inline bootstrap scripts in this static Next.js export.
// One policy covers deep links, directory indexes and the custom 404.
export function securityHeaders(directory, preview, turnstile = false) {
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

  const challenge = turnstile ? " https://challenges.cloudflare.com" : "";

  const analytics =
    !preview &&
    site.approvals.privacy === true &&
    site.ga4_measurement_id.trim();

  const tag = analytics ? " https://www.googletagmanager.com" : "";

  const collection = analytics
    ? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com"
    : "";

  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    `frame-src https://www.google.com${challenge}`,
    "form-action 'self'",
    `connect-src 'self'${collection}`,
    `img-src 'self' data:${collection}`,
    "style-src 'self' 'unsafe-inline'",
    "script-src-attr 'none'",
    `script-src 'self'${challenge}${tag} ${[...hashes].join(" ")}`,
  ];

  return [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  X-Frame-Options: DENY",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()",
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

  for (const path of readdirSync(directory, { recursive: true })) {
    const parts = path.split(/[\\/]/);
    const segment = parts.findIndex((part) => part.startsWith("__next."));

    if (segment < 0 || segment === parts.length - 1 || !path.endsWith(".txt"))
      continue;

    const flat = join(
      directory,
      ...parts.slice(0, segment),
      parts.slice(segment).join("."),
    );

    if (!existsSync(flat)) {
      copyFileSync(join(directory, path), flat);
    }
  }

  if (existsSync(definition))
    throw new Error("Rebuild from a fresh export before preparing Netlify.");

  // These exact hosts serve the main deployment even during draft review.
  // Leave branch and PR hostnames independent.
  const hostname = site.netlify_hostname;
  const origin = site.website_url;

  if (
    hostname !== "fairanchorr.netlify.app" ||
    origin !== "https://www.fairanchor.ca"
  ) {
    throw new Error("Check the production and Netlify hostnames.");
  }

  const aliases = [
    "https://" + hostname,
    "http://" + hostname,
    "https://fairanchor.ca",
    "http://fairanchor.ca",
    "http://www.fairanchor.ca",
  ];

  writeFileSync(
    join(directory, "_redirects"),
    aliases.map((alias) => `${alias}/* ${origin}/:splat 301!\n`).join(""),
  );

  // A stale test setting must never register a sample form on the hosted site.
  if (mode === "live" || (mode === "test" && env.NETLIFY !== "true")) {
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
    securityHeaders(
      directory,
      preview,
      !preview ||
        (mode === "test" &&
          env.NETLIFY !== "true" &&
          env.TURNSTILE_SITE_KEY === "ci-widget"),
    ),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  prepareNetlify(
    fileURLToPath(new URL("../out/", import.meta.url)),
    process.env,
  );

  console.log("Prepared Netlify export and response headers.");
}
