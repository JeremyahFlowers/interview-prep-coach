// Formats the worked example's result as plain text.
//
// Where this fits: last step of the one-way flow (schedules + rows -> text). Pure, so the golden test can pin it.

const PERCENT = 100;
const NO_ATTEMPTS_TEXT = "no attempts yet";
const NOTHING_TEXT = "nothing yet";

function percentText(rate) {
  return rate === null ? NO_ATTEMPTS_TEXT : `${Math.round(rate * PERCENT)}% clean`;
}

/**
 * @param {{today: string, intervals: readonly number[], schedules: import("./types.mjs").ProblemSchedule[],
 *   rows: import("./types.mjs").PatternRow[]}} input
 * @returns {string} ends with one newline
 */
export function formatReport({ today, intervals, schedules, rows }) {
  const problemLines = schedules.map(
    (s) => `  ${s.id} (${s.pattern}): box ${s.box}, next ${s.nextDay}, ${s.due ? "due" : "not due"}`,
  );
  const patternLines = rows.map(
    (r, i) =>
      `${i === 0 ? ">" : " "} ${r.pattern}: ${r.due} of ${r.problems} problems due, ${r.attempts} attempts, ${percentText(r.cleanRate)}`,
  );
  return [
    `Spaced repetition by pattern on ${today} (box intervals: ${intervals.join(", ")} days)`,
    "",
    "Problems:",
    ...problemLines,
    "",
    "Patterns:",
    ...patternLines,
    "",
    `Practise first: ${rows[0]?.pattern ?? NOTHING_TEXT}`,
    "",
  ].join("\n");
}
