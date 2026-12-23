// Shapes shared by the four-week-plan sample (JSDoc only; exports nothing at runtime).
//
// Where this fits: the contract between modules. Week code depends on `PhaseOf`, never on how a phase is decided.

/** @typedef {string} Day  A `YYYY-MM-DD` string that `parseDay` accepted. */
/** @typedef {{start: Day, interview: Day}} RunUp  `interview` is after `start`. */
/** @typedef {"foundations" | "mixed" | "simulation"} PhaseKey */
/** @typedef {{foundationsBefore: number, mixedBefore: number, simulationWeeks: number}} PhaseRule */
/** The one thing week code depends on: which phase a given day of the run-up falls in. @typedef {(day: Day) => PhaseKey} PhaseOf */
/** @typedef {{phase: PhaseKey, from: Day}} Segment  The phase, and the first day of it inside one week. */
/** @typedef {{week: number, from: Day, to: Day, segments: Segment[]}} WeekRow */
/** @typedef {{key: string, label: string, weeksNeeded: number}} StartingPoint */
/** @typedef {{days: number, weeks: number, needed: number, shortBy: number}} Verdict */
/** @callback Write @param {string} text @returns {void} */

export {};
