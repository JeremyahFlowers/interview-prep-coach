// Runs the swept suite in a child process for one scenario.
//
// Where this fits: the only file that starts a process. It is the concrete RunScenario the sweep is given; `spawn` is
// injected (production passes spawnSync) so tests never start a child. The child must be a separate process because
// TZ is read once at startup, and an environment variable is all a child inherits.

import { ScenarioRunError } from "./errors.mjs";
import { countTestcases, parseJunitFailures } from "./junit.mjs";
import { PINNED_NOW_VARIABLE } from "./pinned-clock.mjs";

/** The environment variable that tells the suite which day-key implementation to test. */
export const IMPL_VARIABLE = "SWEEP_IMPL";

/**
 * Set by an outer `node --test`. A child that inherits it believes it is a nested test file and prints no JUnit, so a
 * sweep started from inside a test run (this folder's own integration test) would see "ran no tests".
 */
const OUTER_TEST_VARIABLE = "NODE_TEST_CONTEXT";

/**
 * @param {{spawn: Function, nodePath: string, cwd: string, preloadPath: string, suitePath: string, baseEnv: object}} deps
 * @returns {import("./types.mjs").CreateRunner}
 */
export function createChildRunner({ spawn, nodePath, cwd, preloadPath, suitePath, baseEnv }) {
  return (impl) => (scenario) => {
    const args = ["--test", "--test-reporter=junit", "--import", preloadPath, suitePath];
    const { [OUTER_TEST_VARIABLE]: _outer, ...cleanEnv } = baseEnv;
    const env = { ...cleanEnv, TZ: scenario.zone, [PINNED_NOW_VARIABLE]: scenario.instant, [IMPL_VARIABLE]: impl };
    const child = spawn(nodePath, args, { cwd, env, encoding: "utf8" });
    if (child.error) throw new ScenarioRunError(`could not start the test run: ${child.error.message}`, { cause: child.error });
    const stdout = child.stdout ?? "";
    const failed = parseJunitFailures(stdout);
    if (failed.length > 0) return failed;
    if (countTestcases(stdout) === 0) throw new ScenarioRunError("test run ran no tests");
    if (child.status !== 0) throw new ScenarioRunError(`test run exited ${child.status} without naming a failing test`);
    return [];
  };
}
