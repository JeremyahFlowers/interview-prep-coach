// The Leitner box rule and the interval table, copied from the app on purpose (see README, "Decision").
//
// Where this fits: pure rule module under the replay. Depends only on the error types.
import { IntervalTableError } from "./errors.mjs";

/** What each outcome does to a problem's box, in the app's order (the order is also the same-day tie-break). */
export const OUTCOMES = Object.freeze([
  Object.freeze({ value: "solved-clean", effect: "up" }),
  Object.freeze({ value: "solved-struggled", effect: "hold" }),
  Object.freeze({ value: "ran-out-of-time", effect: "back" }),
  Object.freeze({ value: "failed", effect: "reset" }),
]);

/** Days to wait after an attempt, by box. The app's defaults. */
export const DEFAULT_INTERVALS_DAYS = Object.freeze([0, 1, 3, 7, 16, 35]);

/**
 * Validates an interval table and returns a frozen copy.
 * It must be a non-empty array of whole numbers >= 0 that never goes down; equal neighbours are allowed.
 * @throws {IntervalTableError}
 */
export function checkIntervals(table) {
  if (!Array.isArray(table) || table.length === 0) {
    throw new IntervalTableError("interval table must be a non-empty array");
  }
  table.forEach((days, i) => {
    if (!Number.isInteger(days) || days < 0) {
      throw new IntervalTableError(`interval ${i} must be a whole number of days >= 0, got ${String(days)}`);
    }
    if (i > 0 && days < table[i - 1]) {
      throw new IntervalTableError(`interval ${i} (${days}) is smaller than the one before it (${table[i - 1]})`);
    }
  });
  return Object.freeze([...table]);
}

/** The box after an outcome: up one (capped at the last box), hold, back one (floor 0) or reset to 0. Unknown holds. */
export function nextBox(box, outcome, boxCount) {
  const effect = OUTCOMES.find((o) => o.value === outcome)?.effect ?? "hold";
  if (effect === "up") return Math.min(box + 1, boxCount - 1);
  if (effect === "reset") return 0;
  if (effect === "back") return Math.max(0, box - 1);
  return box;
}
