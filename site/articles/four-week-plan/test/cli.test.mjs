import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_FROM, DEFAULT_RUN_UP_DAYS, DEFAULT_START, EXIT, MAX_RUN_UP_DAYS, USAGE, parseCliArgs, runCli } from "../src/cli.mjs";
import { addDays } from "../src/days.mjs";
import { PlanArgumentError } from "../src/errors.mjs";
import { PHASE_RULE } from "../src/phases.mjs";
import { GOLDEN } from "./golden.mjs";

function makeSubject(argv, rule = PHASE_RULE) {
  const out = [];
  const err = [];
  const code = runCli({ argv, rule, write: (t) => out.push(t), writeError: (t) => err.push(t) });
  return { code, out: out.join(""), err: err.join("") };
}

test("test_runCli_startAndFrom_writesGoldenAndExitsZero", () => {
  const r = makeSubject(["--start=2026-12-28", "--from=rusty"]);
  assert.equal(r.code, EXIT.ok);
  assert.equal(r.out, GOLDEN);
  assert.equal(r.err, "");
});

test("test_runCli_noFlags_usesTheDocumentedDefaults", () => {
  assert.equal(DEFAULT_START, "2026-12-28");
  assert.equal(DEFAULT_RUN_UP_DAYS, 28);
  assert.equal(DEFAULT_FROM, "rusty");
  assert.equal(makeSubject([]).out, GOLDEN);
});

test("test_parseCliArgs_interviewGiven_replacesTheFourWeekDefault", () => {
  const { runUp } = parseCliArgs(["--start=2026-12-28", "--interview=2027-02-08"]);
  assert.deepEqual(runUp, { start: "2026-12-28", interview: "2027-02-08" });
});

test("test_parseCliArgs_fromNew_picksThatStartingPoint", () => {
  assert.equal(parseCliArgs(["--from=new"]).startingPoint.key, "new");
});

test("test_parseCliArgs_longestRunUp_isAccepted", () => {
  const interview = addDays(DEFAULT_START, MAX_RUN_UP_DAYS);
  assert.equal(parseCliArgs([`--interview=${interview}`]).runUp.interview, interview);
});

const REFUSED = [
  ["--start=2026-02-30", "--start"],
  ["--start=", "--start"],
  ["--start", "--start"],
  ["--interview=nope", "--interview"],
  ["--interview=2026-12-28", "--interview"],
  ["--interview=2026-12-01", "--interview"],
  [`--interview=${addDays(DEFAULT_START, MAX_RUN_UP_DAYS + 1)}`, "--interview"],
  ["--from=expert", "--from"],
  ["--from=", "--from"],
  ["--from=__proto__", "--from"],
  ["--nope", "--nope"],
  ["extra", "extra"],
];
for (const [bad, flag] of REFUSED) {
  test(`test_runCli_${bad}_exitsTwoWithUsageOnly`, () => {
    const r = makeSubject([bad]);
    assert.equal(r.code, EXIT.usage);
    assert.equal(r.out, "");
    assert.ok(r.err.includes(USAGE));
    assert.ok(r.err.includes(flag), r.err);
    assert.throws(() => parseCliArgs([bad]), PlanArgumentError);
  });
}

test("test_runCli_brokenRule_propagatesInsteadOfUsage", () => {
  assert.throws(() => makeSubject([], null), TypeError);
});

test("test_usage_namesEveryStartingPointKey", () => {
  assert.ok(USAGE.endsWith("[--from=sharp|rusty|new]"));
});
