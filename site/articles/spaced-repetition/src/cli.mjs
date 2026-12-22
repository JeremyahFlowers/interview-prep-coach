// Command-line layer: parses `--today`, runs the pipeline, writes the report.
//
// Where this fits: between the composition root (schedule.mjs, the only reader of `process`) and the pure modules.
// Bad CLI input is the only untrusted input: it exits 2 with usage and computes nothing. A broken `problems` list or
// interval table is a bug in the reader's copy, so those errors propagate and crash loudly.
import { parseArgs } from "node:util";
import { parseDay } from "./days.mjs";
import { ScheduleArgumentError } from "./errors.mjs";
import { patternRows, scheduleProblems } from "./patterns.mjs";
import { formatReport } from "./report.mjs";
import { makeScheduler } from "./schedule.mjs";

export const USAGE = "usage: node schedule.mjs [--today=YYYY-MM-DD]";
export const EXIT = Object.freeze({ ok: 0, usage: 2 });
/** The day the worked example is built around; the script never reads a clock. */
export const DEFAULT_TODAY = "2026-12-24";

/**
 * @param {string[]} argv
 * @returns {{today: string}}
 * @throws {ScheduleArgumentError}
 */
export function parseCliArgs(argv) {
  let values;
  try {
    ({ values } = parseArgs({ args: argv, strict: true, allowPositionals: false, options: { today: { type: "string" } } }));
  } catch (error) {
    if (typeof error?.code === "string" && error.code.startsWith("ERR_PARSE_ARGS_")) {
      throw new ScheduleArgumentError(error.message, { cause: error });
    }
    throw error;
  }
  if (values.today === undefined) return { today: DEFAULT_TODAY };
  if (parseDay(values.today) === null) {
    throw new ScheduleArgumentError(`--today must be a real YYYY-MM-DD day, got "${values.today}"`);
  }
  return { today: values.today };
}

/**
 * @param {{argv: string[], problems: readonly import("./types.mjs").Problem[], intervals: readonly number[],
 *   write: import("./types.mjs").Write, writeError: import("./types.mjs").Write}} deps
 * @returns {number} the exit code
 */
export function runCli({ argv, problems, intervals, write, writeError }) {
  let today;
  try {
    ({ today } = parseCliArgs(argv));
  } catch (error) {
    if (!(error instanceof ScheduleArgumentError)) throw error;
    writeError(`${error.message}\n${USAGE}\n`);
    return EXIT.usage;
  }
  const scheduler = makeScheduler(intervals);
  const schedules = scheduleProblems(problems, scheduler, today);
  write(formatReport({ today, intervals: scheduler.intervals, schedules, rows: patternRows(schedules) }));
  return EXIT.ok;
}
