// Calendar-day helpers for the four-week-plan sample.
//
// Where this fits: leaf module used by the phase rule, the week rows and the CLI. Everything is UTC arithmetic on
// YYYY-MM-DD strings, so the output is the same under any TZ (the app itself counts local days; see the README).
import { PlanArgumentError } from "./errors.mjs";

const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;
/** Shared by the phase rule and the week rows so the two cannot disagree on what a week is. */
export const DAYS_PER_WEEK = 7;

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

function utcMs(day) {
  const [year, month, date] = day.split("-").map(Number);
  return Date.UTC(year, month - 1, date);
}

/**
 * `day` plus `n` whole days, as YYYY-MM-DD. `day` must already be valid.
 * @throws {PlanArgumentError} when the result leaves the four-digit years the format can express.
 */
export function addDays(day, n) {
  const moved = new Date(utcMs(day) + n * MS_PER_DAY);
  const result = Number.isNaN(moved.getTime()) ? null : parseDay(moved.toISOString().slice(0, 10));
  if (result === null) throw new PlanArgumentError(`${day} plus ${n} days is outside YYYY-MM-DD's range`);
  return result;
}

/** Whole days from `from` to `to` (negative when `to` is earlier). Both must already be valid. */
export function daysBetween(from, to) {
  return Math.round((utcMs(to) - utcMs(from)) / MS_PER_DAY);
}
