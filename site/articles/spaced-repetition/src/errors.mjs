// The three error types of the spaced-repetition sample.
//
// Where this fits: leaf module of the teaching folder; every other module throws one of these so the CLI can tell
// "you gave me bad input" (exit 2) from "your copy of the data or table is broken" (a programming error, left to crash).

/** Bad command-line input: an unknown flag, a missing or malformed `--today`. The CLI turns it into usage and exit 2. */
export class ScheduleArgumentError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ScheduleArgumentError";
  }
}

/** An interval table that is empty, not whole numbers, negative or decreasing. */
export class IntervalTableError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "IntervalTableError";
  }
}

/** A problem history that cannot be replayed: attempts is not an array, or an attempt's day is not a real day. */
export class HistoryError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "HistoryError";
  }
}
