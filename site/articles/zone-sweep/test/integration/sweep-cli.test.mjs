// Spawns the real entry point; about a dozen child test runs in total. Kept apart from the unit tests on purpose.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "sweep.mjs");
const run = (args, cwd) => spawnSync(process.execPath, [ENTRY, ...args], { encoding: "utf8", cwd });

test("test_sweep_fixedDefault_printsPassPerScenarioExitsZero", () => {
  const result = run([]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stdout.split("\n").filter((l) => l.startsWith("PASS")).length, 7);
  assert.match(result.stdout, /Swept 7 scenarios: 7 passed/);
});

test("test_sweep_buggyDefault_namesFailingTestAndNearMidnightScenarioExitsOne", () => {
  const result = run(["--buggy"]);
  assert.equal(result.status, 1);
  const failing = result.stdout.split("Failing tests:\n")[1];
  assert.ok(failing.includes("dayKey names the local calendar day"));
  assert.ok(failing.includes("America/Los_Angeles 23:30"));
  assert.ok(failing.includes("Pacific/Kiritimati 00:30"));
  assert.match(result.stdout, /4 passed, 3 failed/);
});

test("test_sweep_noonBuggyAndFixed_bothExitZero", () => {
  assert.equal(run(["--noon"]).status, 0);
  assert.equal(run(["--noon", "--buggy"]).status, 0);
});

test("test_sweep_unknownZone_exitsTwoWithUsageOnStderr", () => {
  const result = run(["--zones=Mars/Base"]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Mars\/Base/);
  assert.match(result.stderr, /usage: node sweep\.mjs/);
});

test("test_sweep_fromAnotherWorkingDirectory_stillRuns", () => {
  assert.equal(run(["--noon"], tmpdir()).status, 0);
});
