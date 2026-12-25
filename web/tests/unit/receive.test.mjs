import { test } from "node:test";
import assert from "node:assert/strict";
import { receive, config } from "../../netlify/edge-functions/contact.ts";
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

function harness(next = async () => new Response("OK")) {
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
    );
  return { send, forwarded, receipts };
}

test("only an approved live origin accepts a validated inquiry", async () => {
  const settings = {
    ...site,
    content_status: "approved",
    website_url: origin,
    approvals: Object.fromEntries(
      Object.keys(site.approvals).map((k) => [k, true]),
    ),
  };

  const live = {
    "form-name": "fairanchor-live",
    name: "নাম Example",
    service: "speeding-tickets",
    email: "fictional@example.invalid",
    message: "I have received a fictional traffic ticket.",
  };

  const { send, forwarded, receipts } = harness();

  const submit = (change = {}, overrides = {}) =>
    send(request({ ...live, ...change }), "live", "production", {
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

  assert.equal((await submit()).status, 200);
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

test("form posts are limited to the dedicated path and production context", async () => {
  assert.equal(guard.excludedPath, config.path);
  assert.equal(guard.method, "POST");
  assert.ok(config.rateLimit.windowLimit > 0);
  const { send, forwarded } = harness();

  for (const req of [
    send(request(), "off"),
    send(request(), "test", "deploy-preview"),
    send(request({}, { origin: "https://other.invalid" })),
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
    { email: "someone@fairanchor.ca" },
    { email: "one@example.com,two@example.com" },
    { email: "one@example.com\r\nBcc: two@example.com" },
    { service_title: "spoofed" },
    { message: "short" },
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
