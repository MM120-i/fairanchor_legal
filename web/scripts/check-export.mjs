import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import site from "../config/site.json" with { type: "json" };

const output = fileURLToPath(new URL("../out/", import.meta.url));
const publishing = process.env.SITE_RELEASE === "public";
const errors = [];
let count = 0;

const privateValues = [
  "RESEND_API_KEY",
  "RESEND_API",
  "TURNSTILE_SECRET_KEY",
  "RESEND_WEBHOOK_SECRET",
]
  .map((key) => process.env[key]?.trim())
  .filter((value) => value && value.length >= 8);

function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      inspect(path);
      continue;
    }

    if (
      privateValues.length &&
      /\.(html|js|txt|map|json|css|xml)$/i.test(entry.name)
    ) {
      const bytes = readFileSync(path);

      if (privateValues.some((value) => bytes.includes(value))) {
        errors.push(
          "Server credential found in the static export. Do not deploy.",
        );
      }
    }

    if (entry.name.endsWith(".html")) {
      count++;
      const html = readFileSync(path, "utf8");
      const approved = publishing && site.approvals.privacy === true;
      const analytics = approved && Boolean(site.ga4_measurement_id.trim());
      const verification =
        approved && Boolean(site.search_console_verification.trim());

      if (
        /<script\b[^>]*src="https:\/\/www\.googletagmanager\.com\//.test(
          html,
        ) !== analytics ||
        html.includes('name="google-site-verification"') !== verification
      ) {
        errors.push(`${relative(output, path)}: unexpected measurement tags`);
      }

      const banner = html.includes('id="draft-banner"');

      if (banner === publishing) {
        errors.push(
          `${relative(output, path)}: draft banner must be ${publishing ? "absent" : "present"}.`,
        );
      }

      if (/\/api\/inquiry/.test(html))
        errors.push(`Unexpected intake form or endpoint in ${path}`);

      if (publishing) {
        const page = relative(output, path).replaceAll("\\", "/");

        const contact = [
          "contact/index.html",
          "bengali/contact/index.html",
        ].includes(page);

        if (
          (contact || /<form\b/i.test(html)) &&
          (!contact ||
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
  process.exitCode = 1;
} else {
  console.log(
    `Static export verified: ${count} HTML files, no legacy API references.`,
  );
}
