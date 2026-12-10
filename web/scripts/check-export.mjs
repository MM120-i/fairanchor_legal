import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const output = new URL("../out/", import.meta.url);
const errors = [];
let count = 0;

function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      inspect(path);
    } else if (entry.name.endsWith(".html")) {
      count++;
      const html = readFileSync(path, "utf8");

      if (/\/api\/inquiry/.test(html)) {
        errors.push(`Unexpected intake form or endpoint in ${path}`);
      }

      if (process.env.SITE_RELEASE === "public") {
        if (/<form\b/i.test(html)) {
          errors.push(
            `Contact delivery must be configured and verified before publishing ${path}`,
          );
        }
        // Catch known unfinished copy even if config approval flags were changed.
        const text = html
          .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
          .replace(/<[^>]*>/g, " ");
        if (
          /\[[^\]]*(?:pending|placeholder)[^\]]*\]|\bdraft\b|awaiting approval|proposed practice|development preview/i.test(
            text,
          )
        ) {
          errors.push(`Unfinished public copy in ${path}`);
        }
      }
    }
  }
}

inspect(fileURLToPath(output));
if (!count) errors.push("No exported HTML pages found.");
for (const error of errors) console.error(error);
if (errors.length) process.exitCode = 1;
else
  console.log(
    `Static export verified: ${count} HTML files, no legacy API references.`,
  );
