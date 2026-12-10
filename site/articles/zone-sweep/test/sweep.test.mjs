import { test } from "node:test";
import assert from "node:assert/strict";
import { ERROR_PREFIX, FAILING_TESTS_HEADER, FAIL_PREFIX, PASS_PREFIX, formatReport, runSweep } from "../src/sweep.mjs";
import { ScenarioRunError } from "../src/errors.mjs";

const makeScenarios = (count) => Array.from({ length: count }, (_, i) => ({ label: `s${i + 1}`, zone: "UTC", instant: "2026-01-15T00:00:00Z" }));
/** A stub runner answering from a map of label to failing test names. */
const stubRun = (answers) => (scenario) => {
  const answer = answers[scenario.label] ?? [];
  if (answer instanceof Error) throw answer;
  return answer;
};

test("test_runSweep_stubFailsOneTestInTwoScenarios_groupsBothUnderThatTest", async () => {
  const result = await runSweep({ scenarios: makeScenarios(3), run: stubRun({ s1: ["t"], s3: ["t"] }) });
  assert.deepEqual([...result.failuresByTest], [["t", ["s1", "s3"]]]);
});

test("test_runSweep_sameTestTwiceInOneScenario_listsScenarioOnce", async () => {
  const result = await runSweep({ scenarios: makeScenarios(1), run: stubRun({ s1: ["t", "t"] }) });
  assert.deepEqual(result.failuresByTest.get("t"), ["s1"]);
});

test("test_runSweep_runnerThrows_recordsErrorOutcomeAndContinues", async () => {
  const result = await runSweep({ scenarios: makeScenarios(2), run: stubRun({ s1: new ScenarioRunError("boom") }) });
  assert.equal(result.outcomes[0].error, "boom");
  assert.deepEqual(result.outcomes[1].failed, []);
});

test("test_runSweep_unexpectedError_propagates", async () => {
  await assert.rejects(runSweep({ scenarios: makeScenarios(1), run: stubRun({ s1: new TypeError("bug") }) }), TypeError);
});

test("test_runSweep_asyncRunner_isAwaited", async () => {
  const run = async () => ["t"];
  const result = await runSweep({ scenarios: makeScenarios(1), run });
  assert.deepEqual(result.outcomes[0].failed, ["t"]);
});

test("test_formatReport_allPass_onePassLinePerScenarioExitZero", async () => {
  const { text, exitCode } = formatReport(await runSweep({ scenarios: makeScenarios(2), run: stubRun({}) }));
  const lines = text.trim().split("\n");
  assert.deepEqual(lines.slice(0, 2), [`${PASS_PREFIX} s1`, `${PASS_PREFIX} s2`]);
  assert.match(lines[2], /Swept 2 scenarios: 2 passed, 0 failed, 0 not run\./);
  assert.equal(exitCode, 0);
});

test("test_formatReport_failure_namesTestAndBothScenariosExitOne", async () => {
  const { text, exitCode } = formatReport(await runSweep({ scenarios: makeScenarios(3), run: stubRun({ s1: ["t"], s3: ["t"] }) }));
  assert.ok(text.includes(`${FAIL_PREFIX} s1`));
  assert.ok(text.includes(`${FAILING_TESTS_HEADER}\n- t  [s1, s3]`));
  assert.match(text, /2 failed/);
  assert.equal(exitCode, 1);
});

test("test_formatReport_errorOutcome_isErrorLineExitOne", async () => {
  const { text, exitCode } = formatReport(await runSweep({ scenarios: makeScenarios(1), run: stubRun({ s1: new ScenarioRunError("ran no tests") }) }));
  assert.ok(text.includes(`${ERROR_PREFIX} s1: ran no tests`));
  assert.match(text, /1 not run/);
  assert.equal(exitCode, 1);
});

test("test_formatReport_zeroScenarios_exitsOne", () => {
  assert.equal(formatReport({ outcomes: [], failuresByTest: new Map() }).exitCode, 1);
});
