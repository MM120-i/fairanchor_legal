import { readFileSync } from "node:fs";
import { validatePublication } from "../src/lib/publication.ts";

const config = JSON.parse(
  readFileSync(new URL("../../config/site.json", import.meta.url), "utf8"),
);

const release = process.argv.includes("--production")
  ? "public"
  : process.env.SITE_RELEASE;

const errors = validatePublication(config, release);

for (const error of errors) {
  console.error(error);
}

if (errors.length) {
  process.exitCode = 1;
} else {
  console.log("Website configuration check passed.");
}
