// Composition root of the zone-sweep sample: the only file that reads `process` or builds concrete dependencies.
//
//   node sweep.mjs [--buggy] [--noon] [--date=YYYY-MM-DD] [--zones=Zone,Zone]
//
// Paths come from import.meta.url, so the command works from any working directory.
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createChildRunner } from "./src/child-runner.mjs";
import { runCli } from "./src/cli.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

const createRunner = createChildRunner({
  spawn: spawnSync,
  nodePath: process.execPath,
  cwd: HERE,
  preloadPath: join(HERE, "src", "preload.mjs"),
  suitePath: join(HERE, "suite", "local-day.check.mjs"),
  baseEnv: process.env,
});

process.exitCode = await runCli({
  argv: process.argv.slice(2),
  createRunner,
  write: (text) => process.stdout.write(text),
  writeError: (text) => process.stderr.write(text),
});
