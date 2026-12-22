// Calendar-day helpers for the spaced-repetition sample.
//
// Where this fits: leaf module used by the replay and the CLI. Everything is UTC arithmetic on YYYY-MM-DD strings,
// because a sample that never shows wall-clock time has no reason to touch the local zone, and output is then the
// same under any TZ.
import { HistoryError } from "./errors.mjs";

const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/** The same text when it is a real calendar day (so `2026-02-30` is refused), otherwise `null`. */
export function parseDay(text) {
  const match = typeof text === "string" ? DAY_PATTERN.exec(text) : null;
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const roundTrips =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return roundTrips ? text : null;
}

/**
 * `day` plus `n` whole days, as YYYY-MM-DD. `day` must already be valid.
 * @throws {HistoryError} when the result leaves the four-digit years the format can express (toISOString would
 *   otherwise emit `+010000-...` or throw a bare RangeError).
 */
export function addDays(day, n) {
  const [year, month, date] = day.split("-").map(Number);
  const moved = new Date(Date.UTC(year, month - 1, date) + n * MS_PER_DAY);
  const result = Number.isNaN(moved.getTime()) ? null : parseDay(moved.toISOString().slice(0, 10));
  if (result === null) throw new HistoryError(`${day} plus ${n} days is outside YYYY-MM-DD's range`);
  return result;
}
