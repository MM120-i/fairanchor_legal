// Lower is better for timings, layout shift and compressed transfer size.
const limits = { lcp: 2500, cls: 0.1, tbt: 200, bytes: 600 * 1024 };

export function performanceSummary(runs) {
  if (runs.length !== 3) {
    throw new Error("Expected three Lighthouse runs.");
  }

  const median = {};

  for (const key of ["score", ...Object.keys(limits)]) {
    const values = runs.map((run) => run[key]);

    if (!values.every(Number.isFinite))
      throw new Error(`Missing Lighthouse metric: ${key}`);

    median[key] = values.sort((a, b) => a - b)[1];
  }

  const failures = [];

  if (median.score < 90) {
    failures.push("score below 90");
  }

  for (const [key, max] of Object.entries(limits)) {
    if (median[key] > max) {
      failures.push(`${key} exceeds ${max}`);
    }
  }

  return { median, failures };
}
