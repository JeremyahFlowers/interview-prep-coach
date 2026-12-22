import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_TODAY, EXIT, USAGE, runCli } from "../src/cli.mjs";
import { DEFAULT_INTERVALS_DAYS } from "../src/boxes.mjs";
import { HistoryError } from "../src/errors.mjs";
import { WORKED_EXAMPLE } from "../src/history.mjs";
import { GOLDEN } from "./golden.mjs";

function makeSubject(argv, problems = WORKED_EXAMPLE) {
  const out = [];
  const err = [];
  const code = runCli({
    argv,
    problems,
    intervals: DEFAULT_INTERVALS_DAYS,
    write: (t) => out.push(t),
    writeError: (t) => err.push(t),
  });
  return { code, out: out.join(""), err: err.join("") };
}

test("test_runCli_today_writesGoldenAndExitsZero", () => {
  const r = makeSubject(["--today=2026-12-24"]);
  assert.equal(r.code, EXIT.ok);
  assert.equal(r.out, GOLDEN);
  assert.equal(r.err, "");
});

test("test_runCli_noFlag_usesDefaultToday", () => {
  assert.equal(DEFAULT_TODAY, "2026-12-24");
  assert.equal(makeSubject([]).out, GOLDEN);
});

for (const bad of [["--today=2026-13-01"], ["--today="], ["--today"], ["--nope"], ["extra"]]) {
  test(`test_runCli_${bad.join("_")}_exitsTwoWithUsageOnly`, () => {
    const r = makeSubject(bad);
    assert.equal(r.code, EXIT.usage);
    assert.equal(r.out, "");
    assert.ok(r.err.includes(USAGE));
  });
}

test("test_runCli_brokenHistory_propagates", () => {
  const broken = [{ id: "x", pattern: "p", attempts: [{ day: "nope", outcome: "failed" }] }];
  assert.throws(() => makeSubject([], broken), HistoryError);
});
