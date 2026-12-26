import { test } from "node:test";
import assert from "node:assert/strict";

import {
  validateContact,
  contactLimits,
} from "../../src/lib/contact-validation.ts";

const values = {
  name: "Fictional Example",
  email: "fictional@example.invalid",
  service: "general",
  subject: "A test inquiry",
  message: "This is a fictional inquiry for development.",
  consent: true,
};

test("complete fictional inquiry passes", () =>
  assert.deepEqual(validateContact(values, ["general"]), {}));

test("only delivery tests restrict the email domain", () => {
  const inquiry = { ...values, email: "visitor+inquiry@fixture-practice.ca" };
  assert.deepEqual(validateContact(inquiry, ["general"], "live"), {});
  assert.match(
    validateContact(inquiry, ["general"], "test").email,
    /@example\.com/,
  );
});

test("empty and whitespace-only entries are rejected", () => {
  const errors = validateContact(
    {
      name: " ",
      email: "",
      service: "",
      subject: " ",
      message: "",
      consent: false,
    },
    ["general"],
  );

  assert.equal(Object.keys(errors).length, 6);
});

test("invalid email, tampered service and short text are rejected", () => {
  const errors = validateContact(
    {
      ...values,
      email: "bad address",
      service: "unknown",
      subject: "ab",
      message: "short",
    },
    ["general"],
  );
  assert.deepEqual(Object.keys(errors).sort(), [
    "email",
    "message",
    "service",
    "subject",
  ]);
});

test("limits are enforced independently of HTML attributes", () => {
  for (const field of ["name", "email", "subject", "message"]) {
    assert.ok(
      validateContact(
        { ...values, [field]: "a".repeat(contactLimits[field] + 1) },
        ["general"],
      )[field],
    );
  }
});

test("names support Unicode and punctuation", () => {
  assert.deepEqual(
    validateContact({ ...values, name: "নাম O’Connor" }, ["general"]),
    {},
  );
});

test("single names, initials, Bengali, accents and email aliases work", () => {
  for (const name of [
    "Li",
    "J. O’Neill",
    "Anne-Marie D'Souza",
    "José",
    "সৈয়দ মনজুর আলী",
  ]) {
    assert.deepEqual(
      validateContact(
        {
          ...values,
          name,
          email: "visitor+help@sub-domain.example.com",
          subject: "ভাড়া সংক্রান্ত প্রশ্ন",
          message: "বাড়ি ভাড়ার বিষয়ে কীভাবে সাহায্য পেতে পারি?",
        },
        ["general"],
      ),
      {},
    );
  }
});

test("reject obvious junk without relying on the browser", () => {
  const cases = {
    name: [
      "12345",
      "Jane42",
      "💻",
      "----",
      "ASDF",
      "aaaaaaa",
      "www.example.com",
      "Jane\tDoe",
    ],
    email: [
      ".abc@example.com",
      "a..b@example.com",
      "abc.@example.com",
      "test@-host.com",
      "test@host-.com",
      "test@host..com",
      "a@b@example.com",
      "a".repeat(65) + "@example.com",
      "a@" + "a".repeat(64) + ".com",
    ],
    subject: [
      "123456",
      "!!!",
      "qwerty",
      "https://example.com",
      "Topic\u2028Injected",
      "Topic\u202eHidden",
    ],
    message: [
      "1".repeat(25),
      "abcd".repeat(8),
      "hi" + " ".repeat(30) + "there",
      "https://example.com/just-a-link",
      "!".repeat(20),
    ],
  };
  for (const [field, examples] of Object.entries(cases)) {
    for (const value of examples) {
      assert.ok(
        validateContact({ ...values, [field]: value }, ["general"])[field],
        field,
      );
    }
  }
});
