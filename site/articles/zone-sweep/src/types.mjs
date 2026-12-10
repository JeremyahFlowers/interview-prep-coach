// JSDoc shapes shared by the sample's modules; exports nothing at runtime.
//
// Where this fits: modules depend on these shapes, never on another module's concrete internals, so the sweep can be
// tested with a stubbed runner and no child process.

/**
 * @typedef {{label: string, zone: string, instant: string}} Scenario
 * `instant` is `YYYY-MM-DDTHH:MM:SSZ`; `label` reads like `America/Los_Angeles 23:30 (2026-01-14)`.
 */

/**
 * Returns the failing test names for one scenario (empty means all passed). Throws `ScenarioRunError` when the suite
 * did not report.
 * @callback RunScenario
 * @param {Scenario} scenario
 * @returns {string[] | Promise<string[]>}
 */

/**
 * @callback CreateRunner
 * @param {"buggy" | "fixed"} impl
 * @returns {RunScenario}
 */

/** @typedef {{scenario: Scenario, failed: string[]} | {scenario: Scenario, error: string}} Outcome */

/** @typedef {{outcomes: Outcome[], failuresByTest: Map<string, string[]>}} SweepResult */

/** @callback Write @param {string} text @returns {void} */

export {};
