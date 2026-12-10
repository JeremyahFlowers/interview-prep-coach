// The sample's command line: parse flags, pick scenarios and a runner, print the report, return an exit code.
//
// Where this fits: sweep.mjs (the composition root) hands in the concrete runner factory and writers, so this file
// never touches `process` or a child. Bad input is one typed error and one exit code (2) and starts no child.

import { parseArgs } from "node:util";
import { SweepArgumentError } from "./errors.mjs";
import { DEFAULT_DATE, DEFAULT_ZONES, buildScenarios, noonScenario } from "./scenarios.mjs";
import { formatReport, runSweep } from "./sweep.mjs";

export const USAGE = "usage: node sweep.mjs [--buggy] [--noon] [--date=YYYY-MM-DD] [--zones=Zone,Zone]";
export const EXIT = Object.freeze({ ok: 0, failed: 1, usage: 2 });

const OPTIONS = {
  buggy: { type: "boolean" },
  noon: { type: "boolean" },
  date: { type: "string" },
  zones: { type: "string" },
};

/**
 * @param {string[]} argv arguments after the script name
 * @returns {{impl: "buggy" | "fixed", scenarios: import("./types.mjs").Scenario[]}}
 * @throws {SweepArgumentError} for anything that is not a valid invocation.
 */
export function parseCliArgs(argv) {
  let values;
  try {
    ({ values } = parseArgs({ args: argv, options: OPTIONS, strict: true, allowPositionals: false }));
  } catch (cause) {
    // parseArgs reports bad flags as TypeErrors with ERR_PARSE_ARGS_* codes; other errors are bugs and propagate.
    if (typeof cause?.code === "string" && cause.code.startsWith("ERR_PARSE_ARGS_")) throw new SweepArgumentError(cause.message, { cause });
    throw cause;
  }
  const date = values.date ?? DEFAULT_DATE;
  const zones = values.zones === undefined ? DEFAULT_ZONES : values.zones.split(",").map((zone) => zone.trim());
  const scenarios = values.noon ? [noonScenario(date)] : buildScenarios({ date, zones: values.zones === "" ? [] : zones });
  return { impl: values.buggy ? "buggy" : "fixed", scenarios };
}

/**
 * Runs the sweep the arguments describe and returns the exit code.
 * @param {{argv: string[], createRunner: import("./types.mjs").CreateRunner, write: import("./types.mjs").Write, writeError: import("./types.mjs").Write}} deps
 * @returns {Promise<number>}
 */
export async function runCli({ argv, createRunner, write, writeError }) {
  let parsed;
  try {
    parsed = parseCliArgs(argv);
  } catch (error) {
    if (!(error instanceof SweepArgumentError)) throw error;
    writeError(`${error.message}\n${USAGE}\n`);
    return EXIT.usage;
  }
  const result = await runSweep({ scenarios: parsed.scenarios, run: createRunner(parsed.impl) });
  const { text, exitCode } = formatReport(result);
  write(text);
  return exitCode === 0 ? EXIT.ok : EXIT.failed;
}
