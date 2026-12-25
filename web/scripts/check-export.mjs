import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("../out/", import.meta.url));
const preflight = process.argv.includes("--preflight");
const errors = [];
let count = 0;

// Evaluate real approvals against the last build without changing its release mode.
if (preflight) {
  const { validatePublication } = await import("../src/lib/publication.ts");

  const config = JSON.parse(
    readFileSync(new URL("../../config/site.json", import.meta.url), "utf8"),
  );

  errors.push(...validatePublication(config, "public"));
}

function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      inspect(path);
    } else if (entry.name.endsWith(".html")) {
      count++;
      const html = readFileSync(path, "utf8");

      if (/\/api\/inquiry/.test(html))
        errors.push(`Unexpected intake form or endpoint in ${path}`);

      if (preflight || process.env.SITE_RELEASE === "public") {
        const page = relative(output, path);

        if (
          /<form\b/i.test(html) &&
          (page.replaceAll("\\", "/") !== "contact/index.html" ||
            html.match(/<form\b/gi)?.length !== 1 ||
            !/<form\b[^>]*data-contact-mode="live"/.test(html) ||
            process.env.CONTACT_MODE !== "live" ||
            process.env.CONTEXT !== "production")
        ) {
          errors.push(
            `Contact delivery must be configured and verified before publishing ${page}`,
          );
        }

        // Catch known unfinished copy even if config approval flags were changed.
        const text = html
          .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
          .replace(/<[^>]*>/g, " ");

        const markers = text.match(/\[[^\]]*(?:pending|placeholder)[^\]]*\]/gi);

        if (markers) {
          for (const marker of markers)
            errors.push(`${page} — ${marker.replace(/\s+/g, " ")}`);
        } else if (
          /\bdraft\b|awaiting approval|proposed practice|development preview/i.test(
            text,
          )
        ) {
          errors.push(`Unfinished public copy in ${page}`);
        }
      }
    }
  }
}

inspect(output);

if (!count) {
  errors.push("No exported HTML pages found.");
}

for (const error of errors) {
  console.error(error);
}

if (errors.length) {
  if (preflight) {
    console.error("Launch blocked. No approvals changed.");
  }

  process.exitCode = 1;
} else if (preflight) {
  console.log(
    "Local preflight passed. Verify the public build, hosting and delivery separately.",
  );
} else {
  console.log(
    `Static export verified: ${count} HTML files, no legacy API references.`,
  );
}
