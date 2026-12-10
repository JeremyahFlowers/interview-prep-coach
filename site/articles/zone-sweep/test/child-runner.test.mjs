import { test } from "node:test";
import assert from "node:assert/strict";
import { createChildRunner } from "../src/child-runner.mjs";
import { ScenarioRunError } from "../src/errors.mjs";

const SCENARIO = { label: "x", zone: "America/Los_Angeles", instant: "2026-01-15T07:30:00Z" };
const PASSING = '<testsuites>\n  <testcase name="t" file="/a/suite.mjs"/>\n</testsuites>\n';
const FAILING = '<testsuites>\n  <testcase name="t" file="/a/suite.mjs" failure="x">\n</testsuites>\n';

/** A runner over a stub spawn that returns `result` and captures its inputs. */
function makeSubject(result, { baseEnv = { KEEP: "me" } } = {}) {
  const captured = {};
  const spawn = (command, args, options) => Object.assign(captured, { command, args, options }) && result;
  const runner = createChildRunner({ spawn, nodePath: "/node", cwd: "/cwd", preloadPath: "/p/preload.mjs", suitePath: "/s/suite.mjs", baseEnv });
  return { captured, run: runner("buggy") };
}

test("test_run_scenario_setsTzNowAndImplInChildEnv", () => {
  const { captured, run } = makeSubject({ status: 0, stdout: PASSING });
  run(SCENARIO);
  assert.equal(captured.options.env.TZ, "America/Los_Angeles");
  assert.equal(captured.options.env.SWEEP_NOW, "2026-01-15T07:30:00Z");
  assert.equal(captured.options.env.SWEEP_IMPL, "buggy");
});

test("test_run_scenario_passesPreloadAndSuitePaths", () => {
  const { captured, run } = makeSubject({ status: 0, stdout: PASSING });
  run(SCENARIO);
  assert.equal(captured.command, "/node");
  assert.deepEqual(captured.args.slice(-3), ["--import", "/p/preload.mjs", "/s/suite.mjs"]);
  assert.ok(captured.args.includes("--test-reporter=junit"));
  assert.equal(captured.options.cwd, "/cwd");
});

test("test_run_scenario_keepsBaseEnv", () => {
  const { captured, run } = makeSubject({ status: 0, stdout: PASSING });
  run(SCENARIO);
  assert.equal(captured.options.env.KEEP, "me");
});

test("test_run_outerTestContextInBaseEnv_isNotPassedToChild", () => {
  const { captured, run } = makeSubject({ status: 0, stdout: PASSING }, { baseEnv: { NODE_TEST_CONTEXT: "child-v8", KEEP: "me" } });
  run(SCENARIO);
  assert.equal("NODE_TEST_CONTEXT" in captured.options.env, false);
  assert.equal(captured.options.env.KEEP, "me");
});

test("test_run_failingJunit_returnsTestNames", () => {
  assert.deepEqual(makeSubject({ status: 1, stdout: FAILING }).run(SCENARIO), ["suite.mjs: t"]);
});

test("test_run_passingJunit_returnsEmpty", () => {
  assert.deepEqual(makeSubject({ status: 0, stdout: PASSING }).run(SCENARIO), []);
});

test("test_run_spawnError_throwsScenarioRunError", () => {
  assert.throws(() => makeSubject({ error: new Error("ENOENT") }).run(SCENARIO), (e) => e instanceof ScenarioRunError && /ENOENT/.test(e.message));
});

test("test_run_nonZeroExitWithoutFailure_throwsScenarioRunError", () => {
  assert.throws(() => makeSubject({ status: 1, stdout: PASSING }).run(SCENARIO), /exited 1/);
});

test("test_run_noTestcase_throwsScenarioRunError", () => {
  assert.throws(() => makeSubject({ status: 0, stdout: "" }).run(SCENARIO), /ran no tests/);
  assert.throws(() => makeSubject({ status: 0 }).run(SCENARIO), ScenarioRunError);
});
