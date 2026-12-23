import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays } from "../src/days.mjs";
import { phaseOn } from "../src/phases.mjs";
import { STARTING_POINTS, startingPointByKey } from "../src/starting-points.mjs";
import { verdictFor, weekRows } from "../src/weeks.mjs";

const START = "2026-12-28";
const runUpOf = (length) => ({ start: START, interview: addDays(START, length) });
const realRows = (length) => {
  const runUp = runUpOf(length);
  return weekRows(runUp, (day) => phaseOn(day, runUp));
};

test("test_weekRows_twentyEightDays_fourRowsOfSevenDays", () => {
  const rows = realRows(28);
  assert.equal(rows.length, 4);
  assert.deepEqual(rows.map((r) => [r.week, r.from, r.to]), [
    [1, "2026-12-28", "2027-01-03"], [2, "2027-01-04", "2027-01-10"], [3, "2027-01-11", "2027-01-17"], [4, "2027-01-18", "2027-01-24"],
  ]);
  assert.deepEqual(rows[1].segments, [{ phase: "foundations", from: "2027-01-04" }, { phase: "mixed", from: "2027-01-09" }]);
});

test("test_weekRows_thirtyDays_lastRowIsTwoDays", () => {
  const rows = realRows(30);
  assert.equal(rows.length, 5);
  assert.deepEqual([rows[4].from, rows[4].to], ["2027-01-25", "2027-01-26"]);
});

test("test_weekRows_twentySixDays_weekTwoHoldsThreePhases", () => {
  assert.deepEqual(realRows(26)[1].segments.map((s) => s.phase), ["foundations", "mixed", "simulation"]);
});

test("test_weekRows_anyRunUp_everyDayAppearsOnceInOrderAndTheInterviewDayIsLeftOut", () => {
  const rows = realRows(30);
  const covered = rows.flatMap((r) => Array.from({ length: 1 + (Date.parse(r.to) - Date.parse(r.from)) / 86_400_000 }, (_, i) => addDays(r.from, i)));
  assert.deepEqual(covered, Array.from({ length: 30 }, (_, i) => addDays(START, i)));
});

test("test_weekRows_stubbedPhaseOf_isUsedInsteadOfTheRealRule", () => {
  const order = ["foundations", "mixed", "simulation"];
  const rows = weekRows(runUpOf(7), (day) => order[Number(day.slice(-2)) % 3]);
  assert.ok(rows[0].segments.length > 2);
});

test("test_weekRows_oneDayRunUp_oneRowOfOneDay", () => {
  const rows = realRows(1);
  assert.deepEqual(rows.map((r) => [r.from, r.to]), [[START, START]]);
});

const verdict = (length, key) => verdictFor(runUpOf(length), startingPointByKey(key));

test("test_verdictFor_fourWeeks_sharpEnoughRustyShortByTwoNewShortByEight", () => {
  assert.deepEqual(verdict(28, "sharp"), { days: 28, weeks: 4, needed: 3, shortBy: 0 });
  assert.equal(verdict(28, "rusty").shortBy, 2);
  assert.equal(verdict(28, "new").shortBy, 8);
});

test("test_verdictFor_exactMatch_isEnough", () => {
  assert.equal(verdict(42, "rusty").shortBy, 0);
});

test("test_verdictFor_underOneWeek_countsAsOneWeek", () => {
  assert.deepEqual(verdict(3, "sharp"), { days: 3, weeks: 1, needed: 3, shortBy: 2 });
});

test("test_verdictFor_partWeekRoundsUp", () => {
  assert.equal(verdict(29, "sharp").weeks, 5);
});

test("test_verdictFor_everyStartingPoint_neverNegative", () => {
  for (const point of STARTING_POINTS) assert.ok(verdictFor(runUpOf(700), point).shortBy === 0);
});
