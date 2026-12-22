import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, parseDay } from "../src/days.mjs";
import { HistoryError } from "../src/errors.mjs";

test("test_parseDay_realDays_returnsSameText", () => {
  assert.equal(parseDay("2026-12-24"), "2026-12-24");
  assert.equal(parseDay("2024-02-29"), "2024-02-29");
});

test("test_parseDay_notARealDay_returnsNull", () => {
  for (const bad of ["2026-13-01", "2026-02-30", "2025-02-29", "", " 2026-12-24", "2026-1-5", undefined, 5]) {
    assert.equal(parseDay(bad), null, String(bad));
  }
});

test("test_addDays_crossesMonthAndYear_rollsOver", () => {
  assert.equal(addDays("2026-12-17", 16), "2027-01-02");
  assert.equal(addDays("2026-02-27", 2), "2026-03-01");
});

test("test_addDays_zero_isIdentity", () => {
  assert.equal(addDays("2026-12-24", 0), "2026-12-24");
});

test("test_addDays_pastYear9999_throwsHistoryError", () => {
  assert.throws(() => addDays("9999-12-31", 1), HistoryError);
});

test("test_addDays_beyondDateRange_throwsHistoryError", () => {
  assert.throws(() => addDays("2026-12-24", 1e20), HistoryError);
});
