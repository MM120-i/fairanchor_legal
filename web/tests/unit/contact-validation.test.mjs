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
