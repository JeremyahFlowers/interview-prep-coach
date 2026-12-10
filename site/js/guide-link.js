// The link from a study-plan guide page into the planner, and the pre-fill it causes on the first-run screen.
//
// Where this fits: pure helpers used by first-run-view.js (reads the URL's week count) and by the static guide
// generator (writes the link). Only app.js touches `location`; this file takes strings.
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
