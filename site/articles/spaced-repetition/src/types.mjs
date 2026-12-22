// Shapes shared by the spaced-repetition sample (JSDoc only; exports nothing at runtime).
//
// Where this fits: the contract between modules. Pattern code depends on `Scheduler`, never on how it is built.

/** @typedef {"solved-clean" | "solved-struggled" | "ran-out-of-time" | "failed"} Outcome  Any other string holds the box. */
/** @typedef {{day: string, outcome: string}} Attempt  `day` is YYYY-MM-DD. */
/** @typedef {{id: string, pattern: string, attempts: Attempt[]}} Problem */
/** @typedef {{box: number, nextDay: string}} Schedule */
/**
 * The only thing pattern code depends on: replays one problem's history against a validated interval table.
 * @typedef {{intervals: readonly number[], replay: (attempts: Attempt[], today: string) => Schedule}} Scheduler
 */
/** @typedef {{id: string, pattern: string, box: number, nextDay: string, due: boolean, attempts: number, clean: number}} ProblemSchedule */
/** @typedef {{pattern: string, problems: number, due: number, attempts: number, cleanRate: number | null}} PatternRow */
/** @callback Write @param {string} text @returns {void} */

export {};
