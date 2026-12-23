import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GOLDEN } from "../golden.mjs";

const ENTRY = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "plan.mjs");
const USAGE_LINE = "usage: node plan.mjs";

const run = (args, tz = "UTC") =>
  spawnSync(process.execPath, [ENTRY, ...args], { encoding: "utf8", env: { ...process.env, TZ: tz } });

test("test_entry_startRusty_isByteIdenticalInEveryZone", () => {
  assert.equal(GOLDEN.split("\n").filter((l) => l.startsWith("Week")).length, 4);
  assert.ok(GOLDEN.includes("2 weeks short"));
  for (const tz of ["UTC", "Pacific/Kiritimati"]) {
    for (let i = 0; i < 2; i += 1) {
      const r = run(["--start=2026-12-28", "--from=rusty"], tz);
      assert.equal(r.status, 0, tz);
      assert.equal(r.stdout, GOLDEN, tz);
    }
  }
});

const BAD_INPUTS = [["--start=2026-02-30"], ["--interview=2026-12-28", "--start=2026-12-28"], ["--from=expert"], ["--nope"]];
for (const args of BAD_INPUTS) {
  test(`test_entry_${args.join("_")}_exitsTwoWithUsageOnStderr`, () => {
    const r = run(args);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, "");
    assert.ok(r.stderr.includes(USAGE_LINE));
  });
}

// The README's command table promises these outputs; pin them so the page cannot drift from the script.
test("test_entry_readmeSharpCommand_printsFourRowsAndEnough", () => {
  const r = run(["--from=sharp"]);
  assert.equal(r.status, 0);
  assert.equal(r.stdout.split("\n").filter((l) => l.startsWith("Week")).length, 4);
  assert.ok(r.stdout.includes("Verdict: enough."));
});

test("test_entry_readmeNewTwelveWeekCommand_printsTwelveRowsAndEnough", () => {
  const r = run(["--from=new", "--interview=2027-03-22"]);
  assert.equal(r.status, 0);
  assert.equal(r.stdout.split("\n").filter((l) => l.startsWith("Week")).length, 12);
  assert.ok(r.stdout.includes("Verdict: enough."));
});

test("test_entry_lastDayOfYear9999_defaultRunUpOverflows_exitsTwoWithUsageOnly", () => {
  const r = run(["--start=9999-12-31"]);
  assert.equal(r.status, 2);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.includes(USAGE_LINE));
});
