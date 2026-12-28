import { test } from "node:test";
import assert from "node:assert/strict";

import contact, {
  receive,
  config,
} from "../../netlify/edge-functions/contact.ts";

import { config as guard } from "../../netlify/edge-functions/guard-forms.ts";
import site from "../../config/site.json" with { type: "json" };

const origin = "https://fixture-practice.ca";

const fields = {
  "form-name": "fairanchor-test",
  "bot-field": "",
  submission_id: crypto.randomUUID(),
  name: "Fictional Example",
  email: "tester@example.com",
  service: "general",
  preferred: "email",
  phone: "",
  court: "",
  next_date: "",
  topic: "Delivery check",
  message: "This is an editable fictional inquiry.",
  consent: "yes",
};

function request(change = {}, headers = {}, extra = "") {
  return new Request(origin + config.path, {
    method: "POST",
    headers: {
      origin,
      "content-type": "application/x-www-form-urlencoded",
      ...headers,
    },
    body: new URLSearchParams({ ...fields, ...change }).toString() + extra,
  });
}

function harness(
  next = async () => new Response("OK"),
  secret = "fixture-private",
) {
  const receipts = new Map();
  const forwarded = [];

  const store = {
    async set(id, status, options) {
      if (options?.onlyIfNew && receipts.has(id)) {
        return { modified: false };
      }

      receipts.set(id, status);
      return { modified: true };
    },
    async get(id) {
      return receipts.get(id);
    },
  };

  const send = (req, mode = "test", deploy = "production", settings = site) =>
    receive(
      req,
      {
        deploy: { context: deploy },
        async next(downstream) {
          forwarded.push(
            Object.fromEntries(new URLSearchParams(await downstream.text())),
          );
          return next();
        },
      },
      mode,
      () => store,
      settings,
      secret,
    );

  return { send, forwarded, receipts };
}

const approved = {
  ...site,
  email_verified: true,
  hours_confirmed: true,
  receives_clients_in_person: true,
  content_status: "approved",
  privacy_effective_date: "2026-02-01",
  privacy_last_updated: "2026-02-05",
  terms: { effective_date: "2026-02-01", version: "1.0" },
  website_url: origin,
  approvals: Object.fromEntries(
    Object.keys(site.approvals).map((k) => [k, true]),
  ),
};

const token = { "cf-turnstile-response": "fixture-token" };

test("only an approved live origin accepts a validated inquiry", async (t) => {
  const settings = approved;
  const verify = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      success: true,
      hostname: "fixture-practice.ca",
      action: "inquiry",
    }),
  );

  const live = {
    "form-name": "fairanchor-live",
    name: "নাম Example",
    service: "speeding-tickets",
    email: "fictional@example.com",
    message: "I have received a fictional traffic ticket.",
  };

  const { send, forwarded, receipts } = harness();

  const submit = (change = {}, overrides = {}) =>
    send(request({ ...live, ...token, ...change }), "live", "production", {
      ...settings,
      ...overrides,
    });

  assert.equal(
    (
      await submit(
        {},
        { approvals: { ...settings.approvals, delivery: false } },
      )
    ).status,
    403,
  );

  assert.equal(
    (await submit({}, { website_url: "https://other.ca" })).status,
    403,
  );

  for (const change of [
    { name: " " },
    { name: "123456" },
    { email: "test..test@example.com" },
    { topic: "!!!!" },
    { message: "asdf".repeat(10) },
    { service: "unknown" },
    { email: "invalid" },
    { topic: "bad\nheader" },
    { message: "x".repeat(2001) },
  ]) {
    assert.equal((await submit(change)).status, 422);
  }

  assert.equal(verify.mock.callCount(), 0);
  assert.equal((await submit()).status, 200);
  const [url, init] = verify.mock.calls[0].arguments;

  assert.equal(
    url,
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
  );

  assert.equal(init.method, "POST");
  assert.equal(init.redirect, "error");

  assert.deepEqual(Object.fromEntries(init.body), {
    secret: "fixture-private",
    response: "fixture-token",
  });

  assert.equal(
    (await submit({ "cf-turnstile-response": "fresh" })).status,
    200,
  );

  assert.deepEqual(forwarded, [
    {
      ...fields,
      ...live,
      inquiry_mode: "live",
      service_title: "Speeding tickets",
    },
  ]);

  assert.deepEqual(
    [...receipts],
    [["live/" + fields.submission_id, "received"]],
  );
});

test("a hosted test setting never opens the local testing path", async (t) => {
  const original = globalThis.Netlify;
  t.after(() => {
    if (original === undefined) delete globalThis.Netlify;
    else globalThis.Netlify = original;
  });
  globalThis.Netlify = { env: { get: () => "test" } };
  assert.equal(
    (await contact(request(), { deploy: { context: "production" } })).status,
    403,
  );
});

test("unverified live submissions never reach storage or Forms", async (t) => {
  const verify = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });

  const live = { "form-name": "fairanchor-live" };
  const { send, forwarded, receipts } = harness();
  const submit = (params) =>
    send(request({ ...live, ...params }), "live", "production", approved);

  assert.equal((await submit({})).status, 422);

  for (const value of ["", " ".repeat(10), "x".repeat(2049)]) {
    assert.equal(
      (await submit({ "cf-turnstile-response": value })).status,
      403,
    );
  }

  for (const secret of ["", "1x" + "0".repeat(31) + "AA"]) {
    const blocked = harness(undefined, secret);
    assert.equal(
      (
        await blocked.send(
          request({ ...live, ...token }),
          "live",
          "production",
          approved,
        )
      ).status,
      403,
    );

    assert.equal(blocked.receipts.size, 0);
  }

  assert.equal(verify.mock.callCount(), 0);
  assert.equal((await submit(token)).status, 403);

  const valid = {
    success: true,
    hostname: "fixture-practice.ca",
    action: "inquiry",
  };

  for (const response of [
    Response.json({
      ...valid,
      success: false,
      "error-codes": ["timeout-or-duplicate"],
    }),
    Response.json({ ...valid, success: "true" }),
    Response.json({ ...valid, hostname: "other.invalid" }),
    Response.json({ ...valid, action: "different" }),
    Response.json(valid, { status: 503 }),
    new Response("invalid"),
  ]) {
    verify.mock.mockImplementation(async () => response);
    const result = await submit(token);
    assert.equal(result.status, 403);
    assert.equal(result.headers.get("cache-control"), "no-store");
    assert.deepEqual(await result.json(), { received: false });
  }

  assert.equal(receipts.size, 0);
  assert.equal(forwarded.length, 0);
});

test("form posts are limited to the dedicated path and production context", async () => {
  assert.equal(guard.excludedPath, config.path);
  assert.equal(guard.method, "POST");

  assert.deepEqual(config.rateLimit, {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  });

  const { send, forwarded } = harness();

  for (const req of [
    send(request(), "off"),
    send(request(), "test", "deploy-preview"),
    send(request({}, { origin: "https://other.invalid" })),
    send(request({}, { "sec-fetch-site": "cross-site" })),
    send(request({ "form-name": "fairanchor-live" })),
  ]) {
    assert.ok(!(await req).ok);
  }

  assert.equal(forwarded.length, 0);
});

test("reject invalid requests and non-test email domains before storage", async () => {
  const { send, forwarded, receipts } = harness();

  for (const change of [
    { name: " " },
    { email: "someone@example.invalid" },
    { email: "one@example.com,two@example.com" },
    { email: "one@example.com\r\nBcc: two@example.com" },
    { service_title: "spoofed" },
    { preferred: "phone" },
    { topic: "bad\nheader" },
    { consent: "no" },
    { service: "unknown" },
    { submission_id: "bad" },
    { "bot-field": "spam" },
    { extra: "field" },
  ]) {
    assert.equal((await send(request(change))).status, 422);
  }

  assert.equal((await send(request({}, {}, "&email=other"))).status, 422);
  assert.equal((await send(request({}, {}, "%E0%80"))).status, 400);

  assert.equal(
    (await send(request({}, { "content-encoding": "gzip" }))).status,
    415,
  );

  assert.equal(
    (await send(request({ message: "a".repeat(32001) }))).status,
    413,
  );

  assert.equal(
    (await send(request({}, { "content-type": "application/json" }))).status,
    415,
  );

  assert.equal(receipts.size, 0);
  assert.equal(forwarded.length, 0);
});

test("concurrent and repeated submissions forward once and store only status", async () => {
  const { send, forwarded, receipts } = harness();
  const [a, b] = await Promise.all([send(request()), send(request())]);
  assert.equal(a.status, 200);
  assert.ok([409, 200].includes(b.status));
  assert.deepEqual(await (await send(request())).json(), { received: true });

  assert.deepEqual(forwarded, [
    {
      ...fields,
      inquiry_mode: "test",
      service_title: "General inquiry / Not sure",
    },
  ]);

  assert.deepEqual(
    [...receipts],
    [["test/" + fields.submission_id, "received"]],
  );
});

test("no false success or repeat forwarding after a timeout or provider failure", async () => {
  for (const next of [
    async () => new Response(null, { status: 500 }),
    async () => {
      throw Error("timeout");
    },
  ]) {
    const { send, forwarded } = harness(next);
    const failed = await send(request());
    assert.ok(!failed.ok);
    assert.deepEqual(await failed.json(), { received: false });
    assert.equal((await send(request())).status, 409);
    assert.equal(forwarded.length, 1);
  }
});
