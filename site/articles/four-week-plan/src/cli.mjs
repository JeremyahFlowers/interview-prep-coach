// Command-line layer: parses the flags, runs the pipeline, writes the report.
//
// Where this fits: between the composition root (plan.mjs, the only reader of `process`) and the pure modules. Bad CLI
// input is the only untrusted input: it exits 2 with usage and prints nothing to stdout. Anything else that throws is a
// bug in the reader's copy of the rule or the table, so it propagates and crashes loudly.
import { parseArgs } from "node:util";
import { addDays, daysBetween, parseDay } from "./days.mjs";
import { PlanArgumentError } from "./errors.mjs";
import { phaseOn } from "./phases.mjs";
import { formatReport } from "./report.mjs";
import { STARTING_POINTS, startingPointByKey } from "./starting-points.mjs";
import { verdictFor, weekRows } from "./weeks.mjs";

/** The flag values a reader may type, built from the table so the two cannot disagree. */
const FROM_CHOICES = STARTING_POINTS.map((point) => point.key).join("|");
export const USAGE = `usage: node plan.mjs [--start=YYYY-MM-DD] [--interview=YYYY-MM-DD] [--from=${FROM_CHOICES}]`;
export const EXIT = Object.freeze({ ok: 0, usage: 2 });
/** The day the worked example starts on; the script never reads a clock. */
export const DEFAULT_START = "2026-12-28";
/** Four weeks, the run-up this page is about, used when --interview is left out. */
export const DEFAULT_RUN_UP_DAYS = 28;
/** The app's own default starting point (DEFAULT_PREP.startingPoint in js/prep.js). */
export const DEFAULT_FROM = "rusty";
/** Two years: keeps one mistyped year from printing hundreds of rows. */
export const MAX_RUN_UP_DAYS = 728;

function requireDay(flag, value) {
  if (parseDay(value) === null) throw new PlanArgumentError(`--${flag} must be a real YYYY-MM-DD day, got "${value}"`);
  return value;
}

/**
 * @param {string[]} argv
 * @returns {{runUp: import("./types.mjs").RunUp, startingPoint: import("./types.mjs").StartingPoint}}
 * @throws {PlanArgumentError}
 */
export function parseCliArgs(argv) {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv, strict: true, allowPositionals: false,
      options: { start: { type: "string" }, interview: { type: "string" }, from: { type: "string" } },
    }));
  } catch (error) {
    if (typeof error?.code === "string" && error.code.startsWith("ERR_PARSE_ARGS_")) {
      throw new PlanArgumentError(error.message, { cause: error });
    }
    throw error;
  }
  const start = requireDay("start", values.start ?? DEFAULT_START);
  const interview = values.interview === undefined ? addDays(start, DEFAULT_RUN_UP_DAYS) : requireDay("interview", values.interview);
  const days = daysBetween(start, interview);
  if (days <= 0) throw new PlanArgumentError(`--interview must be after --start, got ${interview} and ${start}`);
  if (days > MAX_RUN_UP_DAYS) throw new PlanArgumentError(`--interview is ${days} days after --start; the most this prints is ${MAX_RUN_UP_DAYS}`);
  const from = values.from ?? DEFAULT_FROM;
  const startingPoint = startingPointByKey(from);
  if (startingPoint === null) throw new PlanArgumentError(`--from must be one of ${FROM_CHOICES}, got "${from}"`);
  return { runUp: { start, interview }, startingPoint };
}

/**
 * @param {{argv: string[], rule?: import("./types.mjs").PhaseRule, write: import("./types.mjs").Write,
 *   writeError: import("./types.mjs").Write}} deps
 * @returns {number} the exit code
 */
export function runCli({ argv, rule, write, writeError }) {
  let parsed;
  try {
    parsed = parseCliArgs(argv);
  } catch (error) {
    if (!(error instanceof PlanArgumentError)) throw error;
    writeError(`${error.message}\n${USAGE}\n`);
    return EXIT.usage;
  }
  const { runUp, startingPoint } = parsed;
  const rows = weekRows(runUp, (day) => phaseOn(day, runUp, rule));
  write(formatReport({ runUp, startingPoint, rows, verdict: verdictFor(runUp, startingPoint) }));
  return EXIT.ok;
}
