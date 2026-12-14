// The links from guide pages into the app: a study-plan guide into the planner (and the pre-fill that causes on the
// first-run screen), and a pattern guide into that pattern's Topics page.
//
// Where this fits: pure helpers used by first-run-view.js (reads the URL's week count), app.js (reads the pattern id)
// and the static guide generators (write the links). Only app.js touches `location`; this file takes strings.
//
// Constraint: the URL is hostile input. Nothing here throws; anything that is not a plain week count in range gives
// no pre-fill, so the first-run screen looks exactly as it did before.

import { addDaysISO } from "./logic.js";

/** Query parameter that carries the plan length in weeks. */
const PLAN_WEEKS_PARAM = "weeks";
/** Shortest and longest plan a link may ask for. */
export const MIN_PLAN_WEEKS = 1;
export const MAX_PLAN_WEEKS = 52;
const DAYS_PER_WEEK = 7;
// Own copy of intake.js's whole-number rule: exporting that one would widen intake.js's surface for one line.
const DIGITS_ONLY = /^\d+$/;

/** "./?weeks=N": relative, so it works under any sub-path. */
export function plannerHref(weeks) {
  return `./?${PLAN_WEEKS_PARAM}=${weeks}`;
}

/**
 * The interview date to pre-fill for a query string, or "" when it carries no valid week count.
 *
 * @param {string | null | undefined} search the page's `location.search`.
 * @param {string} today ISO day the form is drawn on.
 */
export function prefillDate(search, today) {
  if (typeof search !== "string") return "";
  const raw = new URLSearchParams(search).get(PLAN_WEEKS_PARAM);
  if (raw === null || !DIGITS_ONLY.test(raw)) return "";
  const weeks = Number(raw);
  if (weeks < MIN_PLAN_WEEKS || weeks > MAX_PLAN_WEEKS) return "";
  return addDaysISO(today, weeks * DAYS_PER_WEEK);
}

/** Query parameter that carries the pattern id a guide's practice link opens. */
const PATTERN_PARAM = "pattern";
/** Pattern ids are lowercase words joined by hyphens; anything else in a URL is ignored, never looked up. */
const PLAIN_PATTERN_ID = /^[a-z0-9-]+$/;

/** "./?pattern=<id>": relative, so it works under any sub-path. */
export function practiceHref(patternId) {
  return `./?${PATTERN_PARAM}=${patternId}`;
}

/**
 * The pattern id a URL asks to open, or "" for anything that is not a plain id in `patternIds`. Never throws.
 *
 * @param {string | null | undefined} search the page's `location.search`.
 * @param {readonly string[]} patternIds ids the visitor's app actually has.
 */
export function linkedPatternId(search, patternIds) {
  if (typeof search !== "string" || !Array.isArray(patternIds)) return "";
  const raw = new URLSearchParams(search).get(PATTERN_PARAM);
  return raw !== null && PLAIN_PATTERN_ID.test(raw) && patternIds.includes(raw) ? raw : "";
}
