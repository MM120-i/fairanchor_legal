import assert from "node:assert/strict";
import { test } from "node:test";
import { performanceSummary } from "../../scripts/performance-budget.mjs";

const limit = { score: 90, lcp: 2500, cls: 0.1, tbt: 200, bytes: 600 * 1024 };
const slow = {
  score: 89,
  lcp: 2501,
  cls: 0.11,
  tbt: 201,
  bytes: 600 * 1024 + 1,
};

test("one slow run does not fail a page at the limits", () => {
  const result = performanceSummary([limit, slow, limit]);
  assert.deepEqual(result.median, limit);
  assert.deepEqual(result.failures, []);
});

test("a repeated regression fails each breached budget", () => {
  const result = performanceSummary([slow, limit, slow]);
  assert.deepEqual(result.median, slow);
  assert.equal(result.failures.length, 5);
});

test("missing measurements cannot silently pass", () => {
  assert.throws(() => performanceSummary([limit, limit]), /three/);
  assert.throws(
    () => performanceSummary([limit, limit, { ...limit, cls: null }]),
    /Missing Lighthouse metric: cls/,
  );
});
