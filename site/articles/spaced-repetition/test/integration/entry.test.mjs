import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GOLDEN } from "../golden.mjs";

const ENTRY = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "schedule.mjs");
const USAGE_LINE = "usage: node schedule.mjs";

const run = (args, tz = "UTC") =>
  spawnSync(process.execPath, [ENTRY, ...args], { encoding: "utf8", env: { ...process.env, TZ: tz } });

test("test_entry_today_isByteIdenticalInEveryZone", () => {
  for (const tz of ["UTC", "Pacific/Kiritimati"]) {
    for (let i = 0; i < 2; i += 1) {
      const r = run(["--today=2026-12-24"], tz);
      assert.equal(r.status, 0, tz);
      assert.equal(r.stdout, GOLDEN, tz);
    }
  }
});

for (const flag of ["--today=2026-13-01", "--today=", "--nope"]) {
  test(`test_entry_${flag}_exitsTwoWithUsageOnStderr`, () => {
    const r = run([flag]);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, "");
    assert.ok(r.stderr.includes(USAGE_LINE));
  });
}
