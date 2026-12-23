import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays } from "../src/days.mjs";
import { PHASES, PHASE_RULE, phaseOn } from "../src/phases.mjs";

const START = "2026-12-28";
const makeSubject = (length, rule) => {
  const runUp = { start: START, interview: addDays(START, length) };
  return (offset) => phaseOn(addDays(START, offset), runUp, rule);
};

test("test_phaseOn_twentyEightDays_foundationsThenMixedThenSimulation", () => {
  const phase = makeSubject(28);
  for (let day = 0; day < 28; day += 1) {
    const expected = day <= 11 ? "foundations" : day <= 13 ? "mixed" : "simulation";
    assert.equal(phase(day), expected, `day ${day}`);
  }
});

test("test_phaseOn_oneDayRunUp_isSimulation", () => {
  assert.equal(makeSubject(1)(0), "simulation");
});

test("test_phaseOn_interviewDay_isSimulation", () => {
  assert.equal(makeSubject(28)(28), "simulation");
});

test("test_phaseOn_lastTwoWeeks_areSimulationEvenBeforeSeventyFivePercent", () => {
  const phase = makeSubject(42);
  assert.equal(phase(27), "mixed");
  assert.equal(phase(28), "simulation");
});

test("test_phaseOn_changedFoundationsThreshold_movesTheChangeDay", () => {
  assert.equal(makeSubject(28)(12), "mixed");
  assert.equal(makeSubject(28, { ...PHASE_RULE, foundationsBefore: 0.5 })(12), "foundations");
});

test("test_phaseOn_dayBeforeStart_isTreatedAsDayZero", () => {
  assert.equal(makeSubject(28)(-3), "foundations");
});

test("test_rule_andPhases_areFrozenAndOrdered", () => {
  assert.ok(Object.isFrozen(PHASE_RULE) && Object.isFrozen(PHASES));
  assert.deepEqual(PHASES.map((p) => p.label), ["Foundations", "Mixed practice", "Simulation"]);
});
