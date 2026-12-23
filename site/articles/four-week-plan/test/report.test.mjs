import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays } from "../src/days.mjs";
import { phaseOn } from "../src/phases.mjs";
import { formatReport } from "../src/report.mjs";
import { startingPointByKey } from "../src/starting-points.mjs";
import { verdictFor, weekRows } from "../src/weeks.mjs";

const makeSubject = (length, key, start = "2026-12-28") => {
  const runUp = { start, interview: addDays(start, length) };
  const startingPoint = startingPointByKey(key);
  return formatReport({ runUp, startingPoint, rows: weekRows(runUp, (d) => phaseOn(d, runUp)), verdict: verdictFor(runUp, startingPoint) });
};

test("test_formatReport_short_namesTheShortfall", () => {
  const text = makeSubject(28, "rusty");
  assert.ok(text.includes("Verdict: 2 weeks short. Done this before, gone rusty needs 6 weeks; this run-up has 4.\n"));
  assert.ok(text.includes("Week 2  2027-01-04 to 2027-01-10  Foundations, then Mixed practice from 2027-01-09\n"));
});

test("test_formatReport_enough_saysEnough", () => {
  assert.ok(makeSubject(28, "sharp").includes("Verdict: enough. Currently sharp needs 3 weeks; this run-up has 4.\n"));
});

test("test_formatReport_shortByOneWeek_usesSingular", () => {
  assert.ok(makeSubject(35, "rusty").includes("Verdict: 1 week short."));
});

test("test_formatReport_oneDayRunUp_usesSingularDayAndWeek", () => {
  assert.ok(makeSubject(1, "sharp").startsWith("Run-up: 2026-12-28 to the interview on 2026-12-29 (1 day, 1 week)\n"));
});

test("test_formatReport_threePhasesInOneWeek_namesEachWithItsDay", () => {
  assert.ok(makeSubject(26, "rusty").includes("Foundations, then Mixed practice from 2027-01-08, then Simulation from 2027-01-09"));
});

test("test_formatReport_tenOrMoreWeeks_alignsTheWeekColumn", () => {
  const lines = makeSubject(84, "new").split("\n").filter((l) => l.startsWith("Week"));
  assert.ok(lines[0].startsWith("Week 1   2026-12-28"));
  assert.ok(lines[11].startsWith("Week 12  "));
});
