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
import alerts from "../../netlify/functions/inquiry-alert.mjs";
import { prepareNetlify } from "../../scripts/prepare-netlify.mjs";

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "fairanchor-preview-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "contact"));

  for (const path of ["index.html", "404.html", "contact/index.html"])
    writeFileSync(join(dir, path), "<script>void 0</script>");

  return dir;
}

test("nested Next page data is available at the client prefetch URL", (t) => {
  const dir = fixture(t);
  const segment = join(dir, "contact", "__next.contact");
  mkdirSync(segment);
  writeFileSync(join(segment, "__PAGE__.txt"), "page data");
  prepareNetlify(dir, {});
  assert.equal(
    readFileSync(join(dir, "contact", "__next.contact.__PAGE__.txt"), "utf8"),
    "page data",
  );
});

test("preview keeps test delivery off and uses script hashes", (t) => {
  const dir = fixture(t);
  prepareNetlify(dir, {});
  assert.equal(existsSync(join(dir, "contact-definition.html")), false);

  assert.match(
    readFileSync(join(dir, "_redirects"), "utf8"),
    /^https:\/\/fairanchorr\.netlify\.app\/\*/,
  );

  const headers = readFileSync(join(dir, "_headers"), "utf8");
  assert.match(headers, /X-Robots-Tag: noindex, nofollow/);
  assert.match(headers, /script-src 'self' 'sha256-/);
  assert.match(headers, /frame-src https:\/\/www.google.com;/);
  assert.match(headers, /frame-ancestors 'none'/);
  assert.match(headers, /form-action 'self'/);
  assert.match(headers, /script-src-attr 'none'/);
  assert.match(headers, /X-Frame-Options: DENY/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /connect-src 'self';/);
  assert.doesNotMatch(headers, /challenges\.cloudflare\.com/);
});

test("a hosted draft omits the sample form even with a leftover test setting", (t) => {
  const dir = fixture(t);
  prepareNetlify(dir, {
    NETLIFY: "true",
    CONTEXT: "production",
    CONTACT_MODE: "test",
  });
  assert.equal(existsSync(join(dir, "contact-definition.html")), false);
  assert.match(readFileSync(join(dir, "_headers"), "utf8"), /noindex/);
});

test("a deploy preview cannot publish and a public deploy cannot enable the test", (t) => {
  const dir = fixture(t);
  const publicEnv = { SITE_RELEASE: "public", CONTEXT: "production" };

  assert.throws(() =>
    prepareNetlify(dir, { ...publicEnv, CONTEXT: "deploy-preview" }),
  );

  assert.throws(() =>
    prepareNetlify(dir, { ...publicEnv, CONTACT_MODE: "test" }),
  );

  assert.throws(() =>
    prepareNetlify(dir, {
      CONTEXT: "branch-deploy",
      CONTACT_MODE: "test",
    }),
  );

  assert.throws(() => prepareNetlify(dir, publicEnv));

  assert.throws(() =>
    prepareNetlify(dir, { CONTEXT: "production", CONTACT_MODE: "live" }),
  );

  prepareNetlify(dir, { ...publicEnv, CONTACT_MODE: "live" });

  assert.match(
    readFileSync(join(dir, "contact-definition.html"), "utf8"),
    /name="fairanchor-live"/,
  );

  const headers = readFileSync(join(dir, "_headers"), "utf8");
  assert.doesNotMatch(headers, /noindex/);

  assert.match(
    headers,
    /frame-src https:\/\/www.google.com https:\/\/challenges.cloudflare.com;/,
  );

  assert.match(
    headers,
    /script-src 'self' https:\/\/challenges.cloudflare.com 'sha256-/,
  );

  assert.doesNotMatch(
    headers,
    /script-src [^;]*(unsafe-inline|unsafe-eval|\*)/,
  );

  assert.equal(
    readFileSync(join(dir, "_redirects"), "utf8").split("\n")[0],
    "https://fairanchorr.netlify.app/* https://www.fairanchor.ca/:splat 301!",
  );
});

test("verified inquiries go to the practice with reply-to and stable keys", async (t) => {
  const dir = fixture(t);
  prepareNetlify(dir, { CONTEXT: "production", CONTACT_MODE: "test" });
  const form = readFileSync(join(dir, "contact-definition.html"), "utf8");
  assert.match(form, /name="fairanchor-test"/);
  assert.match(form, /name="inquiry_mode"/);
  assert.match(form, /name="service_title"/);
  assert.match(form, /data-netlify="true"/);
  assert.match(form, /netlify-honeypot="bot-field"/);

  const data = {
    inquiry_mode: "test",
    consent: "yes",
    submission_id: crypto.randomUUID(),
    name: "Fictional Example",
    email: "other@example.com",
    service_title: "Speeding tickets",
    preferred: "email",
    topic: "Private topic",
    message: "Test inquiry\nবাংলা <b>example</b>",
  };

  const request = t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
  }));

  const original = process.env;

  t.after(() => {
    process.env = original;
  });

  process.env = { RESEND_API_KEY: "mock" };
  await alerts.formSubmitted({ data });
  process.env.CONTACT_MODE = "test";

  await alerts.formSubmitted({
    data: { ...data, submission_id: "invalid" },
  });

  assert.equal(request.mock.callCount(), 0);

  await assert.rejects(
    alerts.formSubmitted({
      data: { ...data, email: "other@example.com\nBcc: bad@example.com" },
    }),
    /Invalid inquiry/,
  );
  await alerts.formSubmitted({ data });

  assert.equal(request.mock.callCount(), 1);
  const [url, init] = request.mock.calls[0].arguments;
  assert.equal(url, "https://api.resend.com/emails");

  assert.equal(
    init.headers["Idempotency-Key"],
    "fairanchor-test/" + data.submission_id,
  );

  assert.deepEqual(JSON.parse(init.body).to, ["info@fairanchor.ca"]);

  assert.equal(
    JSON.parse(init.body).from,
    "FairAnchor <alerts@notify.fairanchor.ca>",
  );

  const testMail = JSON.parse(init.body);
  assert.equal(testMail.subject, "FairAnchor delivery test");
  assert.match(testMail.text, /TEST ONLY/);

  process.env.CONTACT_MODE = "live";
  await alerts.formSubmitted({ data });
  await alerts.formSubmitted({ data: { ...data, inquiry_mode: undefined } });
  assert.equal(request.mock.callCount(), 1);

  const liveEvent = { data: { ...data, inquiry_mode: "live" } };
  await alerts.formSubmitted(liveEvent);
  await alerts.formSubmitted(liveEvent);
  const live = request.mock.calls[1].arguments[1];

  assert.equal(
    live.headers["Idempotency-Key"],
    "fairanchor-live/" + data.submission_id,
  );

  assert.deepEqual(live.headers, request.mock.calls[2].arguments[1].headers);
  const liveMail = JSON.parse(live.body);
  assert.equal(liveMail.subject, "New FairAnchor website inquiry");

  for (const mail of [testMail, liveMail]) {
    assert.equal(mail.reply_to, data.email);
    assert.deepEqual(mail.to, ["info@fairanchor.ca"]);
    assert.equal(mail.html, undefined);

    for (const value of [
      data.name,
      data.email,
      data.service_title,
      data.topic,
      data.message,
    ]) {
      assert.ok(mail.text.includes(value));
    }
  }

  request.mock.mockImplementation(async () => ({ ok: false, status: 429 }));
  await assert.rejects(alerts.formSubmitted(liveEvent), /429/);
  process.env.RESEND_API_KEY = " ";
  await assert.rejects(alerts.formSubmitted(liveEvent), /Missing Resend/);
});
