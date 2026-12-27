import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isBusinessEmail,
  publicOrigin,
  validatePublication,
} from "../../src/lib/publication.ts";

function approvedConfig() {
  // Syntax-only fixture, never deployed or contacted.
  return {
    content_status: "approved",
    firm_name: "Fixture Practice",
    website_url: "https://fixture-practice.ca",
    business_email: "hello@fixture-practice.ca",
    business_phone: "+1 416-555-0100",
    address: {
      streetAddress: "1 Example Street",
      addressLocality: "Toronto",
      addressRegion: "Ontario",
      postalCode: "M1A 1A1",
      addressCountry: "CA",
    },
    hours: "By appointment only",
    languages: ["English"],
    service_area: ["Toronto"],
    notary_enabled: false,
    notary_verified: false,
    approvals: {
      business_details: true,
      content: true,
      privacy: true,
      delivery: true,
      deployment: true,
    },
  };
}

test("preview supports missing business details without authorizing publication", () => {
  const config = {
    ...approvedConfig(),
    content_status: "draft",
    website_url: null,
    business_email: null,
  };

  assert.deepEqual(validatePublication(config, undefined), []);
  assert.ok(validatePublication(config, "public").length >= 3);
});

test("a complete approved configuration can be published", () => {
  assert.deepEqual(validatePublication(approvedConfig(), "public"), []);
});

test("draft content blocks a public release even with all approvals", () => {
  const config = { ...approvedConfig(), content_status: "draft" };
  assert.deepEqual(validatePublication(config, "preview"), []);
  assert.deepEqual(validatePublication(config, "public"), [
    "Public build blocked: content is still a draft.",
  ]);
});

test("public builds require usable local business information", () => {
  const config = approvedConfig();

  for (const invalid of [
    { business_phone: "+1 416-555-0100 ext pending" },
    { business_phone: "" },
    { address: { ...config.address, streetAddress: " " } },
    { address: { ...config.address, postalCode: "pending" } },
    { languages: ["English", ""] },
    { languages: [] },
    { hours: "" },
  ]) {
    assert.ok(validatePublication({ ...config, ...invalid }, "public").length);
  }
});

test("each outstanding approval prevents publication", () => {
  for (const key of Object.keys(approvedConfig().approvals)) {
    const config = approvedConfig();
    config.approvals[key] = false;

    assert.ok(
      validatePublication(config, "public").some((error) =>
        error.includes(key),
      ),
    );
  }
});

test("public origins reject local, placeholder and malformed addresses", () => {
  for (const value of [
    null,
    "not a url",
    "http://fixture-practice.ca",
    "https://localhost",
    "https://127.0.0.1",
    "https://example.com",
    "https://firm.invalid",
    "https://fixture-practice.ca/path",
    "https://fixture-practice.ca?tracking=1",
    "https://user:password@fixture-practice.ca",
  ]) {
    assert.equal(publicOrigin(value), null);
  }
  assert.equal(
    publicOrigin("https://fixture-practice.ca/"),
    "https://fixture-practice.ca",
  );
});

test("email contact rejects placeholders, header injection and URLs", () => {
  for (const email of [
    null,
    "[email pending]",
    "hello@example.com",
    "hello@firm.invalid",
    "mailto:hello@fixture-practice.ca",
    "hello@fixture-practice.ca?subject=hello",
    "hello@fixture-practice.ca\r\nBcc:someone@fixture-practice.ca",
  ]) {
    assert.equal(isBusinessEmail(email), false);
  }
  assert.equal(isBusinessEmail("hello@fixture-practice.ca"), true);
});

test("unverified notary claims cannot be enabled or hidden in the firm name", () => {
  const config = approvedConfig();
  config.firm_name = "Fixture Notary Services";

  assert.ok(
    validatePublication(config, "public").some((error) => /Notary/.test(error)),
  );

  config.notary_verified = true;
  assert.deepEqual(validatePublication(config, "public"), []);
});

test("unknown release modes fail rather than accidentally enabling indexing", () => {
  assert.ok(validatePublication(approvedConfig(), "production").length);
});
