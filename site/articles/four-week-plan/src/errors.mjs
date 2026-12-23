// The error type of the four-week-plan sample.
//
// Where this fits: leaf module of the teaching folder; the CLI turns it into usage and exit 2. Anything else that is
// thrown is a bug in the reader's copy of the rule or the table, and is left to crash loudly.

/** Bad command-line input: an unknown flag, a malformed or unreal day, a run-up that ends before it starts. */
export class PlanArgumentError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "PlanArgumentError";
  }
}
