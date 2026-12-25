import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

test("local Edge Function imports stay inside Netlify's web base", () => {
  const base = new URL("../../", import.meta.url);
  const entries = new URL("netlify/edge-functions/", base);
  const visited = new Set();

  // Node can resolve files above web/ that the deployed bundle cannot see.
  function check(file) {
    if (visited.has(file.href)) {
      return;
    }

    visited.add(file.href);
    const source = readFileSync(file, "utf8");

    if (file.pathname.endsWith(".json")) {
      return;
    }

    for (const { fileName } of ts.preProcessFile(source).importedFiles) {
      if (!fileName.startsWith(".") && !fileName.startsWith("/")) {
        continue;
      }

      const dependency = new URL(fileName, file);

      assert.ok(
        dependency.href.startsWith(base.href),
        `${file.pathname} imports ${fileName} outside web/`,
      );

      check(dependency);
    }
  }

  for (const name of readdirSync(entries)) {
    if (name.endsWith(".ts")) {
      check(new URL(name, entries));
    }
  }
});
