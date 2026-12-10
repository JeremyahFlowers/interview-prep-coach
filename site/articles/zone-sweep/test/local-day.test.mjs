import { test } from "node:test";
import assert from "node:assert/strict";
import { DAY_KEY_IMPLEMENTATIONS, localDayKey, utcDayKey } from "../src/local-day.mjs";

/** A Date-like object with fixed getters, so the machine's zone never matters. */
const fakeDate = ({ local, iso }) => ({
  getFullYear: () => local[0],
  getMonth: () => local[1] - 1,
  getDate: () => local[2],
  toISOString: () => iso,
});

test("test_localDayKey_lateEveningLocal_namesLocalDay", () => {
  const evening = fakeDate({ local: [2026, 1, 14], iso: "2026-01-15T07:30:00.000Z" });
  assert.equal(localDayKey(evening), "2026-01-14");
});

test("test_utcDayKey_lateEveningAheadOfUtc_namesUtcDay", () => {
  const evening = fakeDate({ local: [2026, 1, 14], iso: "2026-01-15T07:30:00.000Z" });
  assert.equal(utcDayKey(evening), "2026-01-15");
});

test("test_localDayKey_singleDigitMonthAndDay_zeroPads", () => {
  assert.equal(localDayKey(fakeDate({ local: [2026, 3, 5], iso: "" })), "2026-03-05");
});

test("test_dayKeyImplementations_names_areBuggyAndFixed", () => {
  assert.deepEqual(Object.keys(DAY_KEY_IMPLEMENTATIONS).sort(), ["buggy", "fixed"]);
  assert.equal(DAY_KEY_IMPLEMENTATIONS.buggy, utcDayKey);
  assert.equal(DAY_KEY_IMPLEMENTATIONS.fixed, localDayKey);
});
