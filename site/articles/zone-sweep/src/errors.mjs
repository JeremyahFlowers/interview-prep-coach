// The two error types of the sweep sample.
//
// Where this fits: leaf module of the zone-sweep teaching folder; every other module throws one of these so the CLI
// can tell "you gave me bad input" (exit 2) from "a scenario did not report" (counted as a failure, exit 1).

/** Bad user input: an unknown zone, a malformed date, a bad flag. The CLI turns it into a usage line and exit code 2. */
export class SweepArgumentError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "SweepArgumentError";
  }
}

/** A scenario's child run did not report a result (could not start, crashed, ran no tests). Never read as a pass. */
export class ScenarioRunError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ScenarioRunError";
  }
}
