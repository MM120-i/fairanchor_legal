import assert from "node:assert/strict";
import { test } from "node:test";

import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

import { tmpdir } from "node:os";
import { join } from "node:path";
import alerts from "../../netlify/functions/test-alert.mjs";
import { prepareNetlify } from "../../scripts/prepare-netlify.mjs";

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "fairanchor-preview-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "contact"));

  for (const path of ["index.html", "404.html", "contact/index.html"])
    writeFileSync(join(dir, path), "<script>void 0</script>");

  return dir;
}

test("preview keeps test delivery off and uses script hashes", (t) => {
  const dir = fixture(t);
  prepareNetlify(dir, {});
  assert.equal(existsSync(join(dir, "delivery-test.html")), false);
  const headers = readFileSync(join(dir, "_headers"), "utf8");
  assert.match(headers, /X-Robots-Tag: noindex, nofollow/);
  assert.match(headers, /script-src 'self' 'sha256-/);
  assert.match(headers, /frame-src https:\/\/www.google.com;/);
  assert.match(headers, /frame-ancestors 'none'/);
  assert.match(headers, /form-action 'self'/);
});

test("a deploy preview cannot publish and a public deploy cannot enable the test", (t) => {
  const dir = fixture(t);
  const publicEnv = { SITE_RELEASE: "public", CONTEXT: "production" };

  assert.throws(() =>
    prepareNetlify(dir, { ...publicEnv, CONTEXT: "deploy-preview" }),
  );

  assert.throws(() =>
    prepareNetlify(dir, { ...publicEnv, NETLIFY_FORM_TEST: "true" }),
  );

  assert.throws(() =>
    prepareNetlify(dir, {
      CONTEXT: "branch-deploy",
      NETLIFY_FORM_TEST: "true",
    }),
  );

  prepareNetlify(dir, publicEnv);
  assert.doesNotMatch(readFileSync(join(dir, "_headers"), "utf8"), /noindex/);
});

test("only the fictional test reaches the fixed Resend inbox, with no form details", async (t) => {
  const dir = fixture(t);
  prepareNetlify(dir, { CONTEXT: "production", NETLIFY_FORM_TEST: "true" });
  const form = readFileSync(join(dir, "delivery-test.html"), "utf8");
  assert.match(form, /data-netlify="true"/);
  assert.match(form, /netlify-honeypot="bot-field"/);

  const data = Object.fromEntries(
    [...form.matchAll(/name="(\w+)"\s+value="([^"]+)"/g)].map(
      ([, name, value]) => [name, value],
    ),
  );

  const request = t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
  }));

  const original = process.env;

  t.after(() => {
    process.env = original;
  });

  process.env = { RESEND_API_KEY: "mock" };
  await alerts.formSubmitted({ data });
  process.env.RESEND_TEST_ALERTS = "true";

  await alerts.formSubmitted({
    data: { ...data, message: "Unrelated inquiry" },
  });

  assert.equal(request.mock.callCount(), 0);

  await alerts.formSubmitted({
    data: { ...data, email: "other@example.com", subject: "private detail" },
  });

  assert.equal(request.mock.callCount(), 1);
  const [url, init] = request.mock.calls[0].arguments;
  assert.equal(url, "https://api.resend.com/emails");

  assert.equal(
    init.headers["Idempotency-Key"],
    "fairanchor-test/" + data.test_id,
  );

  assert.deepEqual(JSON.parse(init.body).to, ["info@fairanchor.ca"]);

  assert.doesNotMatch(
    init.body,
    /other@example|private detail|Fictional delivery/,
  );

  request.mock.mockImplementation(async () => ({ ok: false, status: 429 }));
  await assert.rejects(alerts.formSubmitted({ data }), /429/);
});
