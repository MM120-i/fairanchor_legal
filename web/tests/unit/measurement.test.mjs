import test from "node:test";
import assert from "node:assert/strict";
import { measurementSettings } from "../../src/lib/measurement.ts";

const configured = {
  approvals: { privacy: true },
  ga4_measurement_id: "G-TEST000000",
  search_console_verification: "fixture-verification",
};

const disabled = { ga4: "", verification: "" };

test("previews, unapproved sites and empty settings omit both tags", () => {
  assert.deepEqual(measurementSettings(configured, false), disabled);

  assert.deepEqual(
    measurementSettings({ ...configured, approvals: { privacy: false } }, true),
    disabled,
  );

  assert.deepEqual(
    measurementSettings(
      {
        ...configured,
        ga4_measurement_id: " ",
        search_console_verification: "",
      },
      true,
    ),
    disabled,
  );
});

test("approved tags are independent and reject pasted markup", () => {
  assert.deepEqual(
    measurementSettings({ ...configured, ga4_measurement_id: "" }, true),
    { ga4: "", verification: configured.search_console_verification },
  );

  assert.deepEqual(
    measurementSettings(
      { ...configured, search_console_verification: "" },
      true,
    ),
    { ga4: configured.ga4_measurement_id, verification: "" },
  );

  for (const field of ["ga4_measurement_id", "search_console_verification"]) {
    assert.throws(() =>
      measurementSettings({ ...configured, [field]: "<script>" }, true),
    );
  }
});
