// The phase rule: which kind of practice a day of the run-up calls for.
//
// Where this fits: the copied heart of the sample. `phaseOn` mirrors `prepPhase` in the app's js/prep.js for a plan that
// has a start day, a mirror a test in the idea's test/ folder checks on every day of several run-ups. The thresholds are a
// value passed in, so a test can change one and see that check fail.
import { DAYS_PER_WEEK, daysBetween } from "./days.mjs";

/** The three phases, in order, with the labels the app shows. */
export const PHASES = Object.freeze([
  Object.freeze({ key: "foundations", label: "Foundations" }),
  Object.freeze({ key: "mixed", label: "Mixed practice" }),
  Object.freeze({ key: "simulation", label: "Simulation" }),
]);

/** The app's numbers: foundations until 40% of the run-up has passed, mixed until 75%, and simulation always in the last
 *  two weeks, whatever the length. */
export const PHASE_RULE = Object.freeze({ foundationsBefore: 0.4, mixedBefore: 0.75, simulationWeeks: 2 });

/**
 * The phase on `day` of a run-up.
 *
 * @param {import("./types.mjs").Day} day
 * @param {import("./types.mjs").RunUp} runUp
 * @param {import("./types.mjs").PhaseRule} [rule]
 * @returns {import("./types.mjs").PhaseKey}
 */
export function phaseOn(day, runUp, rule = PHASE_RULE) {
  const left = daysBetween(day, runUp.interview);
  const weeksOut = Math.max(0, Math.ceil(left / DAYS_PER_WEEK));
  if (weeksOut <= rule.simulationWeeks) return "simulation";
  const elapsed = Math.max(0, daysBetween(runUp.start, day));
  const total = elapsed + Math.max(0, left);
  if (total <= 0) return "simulation";
  const through = elapsed / total;
  if (through < rule.foundationsBefore) return "foundations";
  if (through < rule.mixedBefore) return "mixed";
  return "simulation";
}
