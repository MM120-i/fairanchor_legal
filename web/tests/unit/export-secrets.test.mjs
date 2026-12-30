import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";

import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("a credential in a nested browser bundle stops the export without printing it", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "fairanchor-export-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "scripts"));
  mkdirSync(join(dir, "config"));

  writeFileSync(
    join(dir, "config", "site.json"),
    JSON.stringify({
      approvals: { privacy: false },
      ga4_measurement_id: "",
      search_console_verification: "",
    }),
  );

  mkdirSync(join(dir, "out", "_next"), { recursive: true });

  copyFileSync(
    new URL("../../scripts/check-export.mjs", import.meta.url),
    join(dir, "scripts", "check-export.mjs"),
  );

  writeFileSync(join(dir, "out", "index.html"), "<h1>Fixture</h1>");

  for (const key of ["RESEND_API_KEY", "TURNSTILE_SECRET_KEY"]) {
    const marker = crypto.randomUUID();
    writeFileSync(join(dir, "out", "_next", "app.js"), JSON.stringify(marker));

    const result = spawnSync(process.execPath, ["scripts/check-export.mjs"], {
      cwd: dir,
      env: { ...process.env, [key]: marker, SITE_RELEASE: "preview" },
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Server credential/);
    assert.ok(!(result.stderr + result.stdout).includes(marker));
  }
});
