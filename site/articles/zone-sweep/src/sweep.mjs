// Runs a list of scenarios through an injected runner and words the result.
//
// Where this fits: between the CLI (which picks scenarios and a runner) and the child-process adapter (which is the
// runner). Knows nothing about processes, so a test can drive it with a stub. A scenario that did not report is an
// error outcome, never a pass: a sweep that silently skipped a scenario would look green.

import { ScenarioRunError } from "./errors.mjs";

/** The three prefixes are all five characters wide so the labels line up. */
export const PASS_PREFIX = "PASS ";
export const FAIL_PREFIX = "FAIL ";
export const ERROR_PREFIX = "ERROR";
export const FAILING_TESTS_HEADER = "Failing tests:";

/**
 * Runs every scenario in order and groups the failures by test name.
 * @param {{scenarios: import("./types.mjs").Scenario[], run: import("./types.mjs").RunScenario}} input
 * @returns {Promise<import("./types.mjs").SweepResult>}
 */
export async function runSweep({ scenarios, run }) {
  const outcomes = [];
  const failuresByTest = new Map();
  for (const scenario of scenarios) {
    try {
      const failed = await run(scenario);
      outcomes.push({ scenario, failed });
      for (const test of failed) {
        const labels = failuresByTest.get(test) ?? [];
        if (!labels.includes(scenario.label)) labels.push(scenario.label);
        failuresByTest.set(test, labels);
      }
    } catch (error) {
      // Only a scenario that did not report is recorded; anything else is a bug in the sweep itself.
      if (!(error instanceof ScenarioRunError)) throw error;
      outcomes.push({ scenario, error: error.message });
    }
  }
  return { outcomes, failuresByTest };
}

const lineFor = ({ scenario, failed, error }) => {
  if (error !== undefined) return `${ERROR_PREFIX} ${scenario.label}: ${error}`;
  return `${failed.length === 0 ? PASS_PREFIX : FAIL_PREFIX} ${scenario.label}`;
};

/**
 * The text to print and the exit code: 0 only when every scenario ran and passed. Zero scenarios is 1, because
 * nothing run is nothing checked.
 * @param {import("./types.mjs").SweepResult} result
 * @returns {{text: string, exitCode: number}}
 */
export function formatReport({ outcomes, failuresByTest }) {
  const lines = outcomes.map(lineFor);
  if (failuresByTest.size > 0) {
    lines.push(FAILING_TESTS_HEADER, ...[...failuresByTest].map(([test, labels]) => `- ${test}  [${labels.join(", ")}]`));
  }
  const errors = outcomes.filter((o) => o.error !== undefined).length;
  const failed = outcomes.filter((o) => o.error === undefined && o.failed.length > 0).length;
  const passed = outcomes.length - errors - failed;
  lines.push(`Swept ${outcomes.length} scenarios: ${passed} passed, ${failed} failed, ${errors} not run.`);
  return { text: `${lines.join("\n")}\n`, exitCode: outcomes.length > 0 && passed === outcomes.length ? 0 : 1 };
}
