// The printed text: the run-up, one line per week and the verdict.
//
// Where this fits: pure formatting at the end of the pipeline. It reads phase labels only; deciding phases is not its job.
import { PHASES } from "./phases.mjs";

const LABELS = new Map(PHASES.map(({ key, label }) => [key, label]));

/** "1 week", "4 weeks": the one place the singular rule lives. */
function counted(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** "Foundations, then Mixed practice from 2027-01-09": every phase in the row, and the day each later one starts. */
function segmentText(segments) {
  const [first, ...later] = segments;
  return [LABELS.get(first.phase), ...later.map(({ phase, from }) => `then ${LABELS.get(phase)} from ${from}`)].join(", ");
}

/**
 * @param {{ runUp: import("./types.mjs").RunUp, startingPoint: import("./types.mjs").StartingPoint,
 *   rows: import("./types.mjs").WeekRow[], verdict: import("./types.mjs").Verdict }} report
 * @returns {string} The whole report, ending in a newline.
 */
export function formatReport({ runUp, startingPoint, rows, verdict }) {
  const labelWidth = `Week ${rows.length}`.length;
  const weekLines = rows.map((row) => `${`Week ${row.week}`.padEnd(labelWidth)}  ${row.from} to ${row.to}  ${segmentText(row.segments)}`);
  const answer = verdict.shortBy === 0 ? "enough" : `${counted(verdict.shortBy, "week")} short`;
  return [
    `Run-up: ${runUp.start} to the interview on ${runUp.interview} (${counted(verdict.days, "day")}, ${counted(verdict.weeks, "week")})`,
    `Starting point: ${startingPoint.label} (needs ${counted(verdict.needed, "week")})`,
    "",
    ...weekLines,
    "",
    `Verdict: ${answer}. ${startingPoint.label} needs ${counted(verdict.needed, "week")}; this run-up has ${verdict.weeks}.`,
    "",
  ].join("\n");
}
