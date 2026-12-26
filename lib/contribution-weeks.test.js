import assert from "node:assert/strict";
import test from "node:test";

import { getContributionWeeks } from "./contribution-weeks.js";

test("totals each week and keeps a short final week", () => {
  const days = Array.from({ length: 9 }, (_, index) => ({
    count: index,
    date: `2026-01-${String(index + 1).padStart(2, "0")}`
  }));

  assert.deepEqual(getContributionWeeks(days), [
    { start: "2026-01-01", end: "2026-01-07", total: 21 },
    { start: "2026-01-08", end: "2026-01-09", total: 15 }
  ]);
});
