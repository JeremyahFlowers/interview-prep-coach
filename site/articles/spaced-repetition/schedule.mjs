// Composition root of the spaced-repetition sample: the only file that reads `process` or picks concrete data.
//
//   node schedule.mjs [--today=YYYY-MM-DD]
import { DEFAULT_INTERVALS_DAYS } from "./src/boxes.mjs";
import { runCli } from "./src/cli.mjs";
import { WORKED_EXAMPLE } from "./src/history.mjs";

process.exitCode = runCli({
  argv: process.argv.slice(2),
  problems: WORKED_EXAMPLE,
  intervals: DEFAULT_INTERVALS_DAYS,
  write: (text) => process.stdout.write(text),
  writeError: (text) => process.stderr.write(text),
});
