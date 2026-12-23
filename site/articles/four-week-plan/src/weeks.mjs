// Week rows and the verdict.
//
// Where this fits: pure logic between the phase rule and the report. It depends on the `PhaseOf` abstraction, never on
// phases.mjs, so its tests can hand it a stand-in rule.
import { DAYS_PER_WEEK, addDays, daysBetween } from "./days.mjs";

/**
 * One row per week from the start day to the day before the interview (the interview is the event, not a study day).
 * The last row may be shorter than seven days, and a row holds one segment per phase it passes through.
 *
 * @param {import("./types.mjs").RunUp} runUp
 * @param {import("./types.mjs").PhaseOf} phaseOf
 * @returns {import("./types.mjs").WeekRow[]}
 */
export function weekRows(runUp, phaseOf) {
  const days = daysBetween(runUp.start, runUp.interview);
  const rows = [];
  for (let first = 0; first < days; first += DAYS_PER_WEEK) {
    const last = Math.min(first + DAYS_PER_WEEK, days) - 1;
    const segments = [];
    for (let offset = first; offset <= last; offset += 1) {
      const day = addDays(runUp.start, offset);
      const phase = phaseOf(day);
      if (segments.at(-1)?.phase !== phase) segments.push({ phase, from: day });
    }
    rows.push({ week: rows.length + 1, from: addDays(runUp.start, first), to: addDays(runUp.start, last), segments });
  }
  return rows;
}

/**
 * Whether the run-up is long enough for a starting point: its length in whole weeks, rounded up (as the app does),
 * against the weeks that starting point needs.
 *
 * @param {import("./types.mjs").RunUp} runUp
 * @param {import("./types.mjs").StartingPoint} startingPoint
 * @returns {import("./types.mjs").Verdict}
 */
export function verdictFor(runUp, startingPoint) {
  const days = daysBetween(runUp.start, runUp.interview);
  const weeks = Math.ceil(days / DAYS_PER_WEEK);
  const needed = startingPoint.weeksNeeded;
  return { days, weeks, needed, shortBy: Math.max(0, needed - weeks) };
}
