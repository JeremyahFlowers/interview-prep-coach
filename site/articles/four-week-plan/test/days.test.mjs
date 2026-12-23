import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, daysBetween, parseDay } from "../src/days.mjs";
import { PlanArgumentError } from "../src/errors.mjs";

test("test_parseDay_realDays_returnsSameText", () => {
  assert.equal(parseDay("2026-12-28"), "2026-12-28");
  assert.equal(parseDay("2024-02-29"), "2024-02-29");
});

test("test_parseDay_notARealDay_returnsNull", () => {
  for (const bad of ["2026-02-30", "2026-13-01", "2025-02-29", "", " 2026-12-28", "2026-1-5", undefined, 5]) {
    assert.equal(parseDay(bad), null, String(bad));
  }
});

test("test_addDays_crossesMonthAndYear_rollsOver", () => {
  assert.equal(addDays("2026-12-28", 28), "2027-01-25");
  assert.equal(addDays("2026-02-27", 2), "2026-03-01");
});

test("test_addDays_zero_isIdentity", () => {
  assert.equal(addDays("2026-12-28", 0), "2026-12-28");
});

test("test_addDays_outsideFourDigitYears_throwsPlanArgumentError", () => {
  assert.throws(() => addDays("9999-12-31", 1), PlanArgumentError);
  assert.throws(() => addDays("2026-12-28", 1e20), PlanArgumentError);
});

test("test_daysBetween_acrossAMonthWithAClockChange_countsWholeDays", () => {
  assert.equal(daysBetween("2027-03-01", "2027-04-01"), 31);
  assert.equal(daysBetween("2026-12-28", "2027-01-25"), 28);
});

test("test_daysBetween_sameDayAndBackwards_zeroAndNegative", () => {
  assert.equal(daysBetween("2026-12-28", "2026-12-28"), 0);
  assert.equal(daysBetween("2026-12-28", "2026-12-25"), -3);
});
