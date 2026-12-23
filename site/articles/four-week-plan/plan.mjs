// Composition root of the four-week-plan sample: the only file that reads `process` or picks the concrete rule.
//
//   node plan.mjs [--start=YYYY-MM-DD] [--interview=YYYY-MM-DD] [--from=sharp|rusty|new]
import { runCli } from "./src/cli.mjs";
import { PHASE_RULE } from "./src/phases.mjs";

process.exitCode = runCli({
  argv: process.argv.slice(2),
  rule: PHASE_RULE,
  write: (text) => process.stdout.write(text),
  writeError: (text) => process.stderr.write(text),
});
