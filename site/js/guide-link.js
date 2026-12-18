// The links from guide pages into the app: a study-plan guide into the planner (and the pre-fill from `?interview=` or
// `?weeks=` that causes on the first-run screen), and a pattern guide into that pattern's Topics page.
//
// Where this fits: pure helpers used by first-run-view.js (reads the URL's week count), date-move-view.js (the
// returning visitor's offer), app.js (reads the pattern id)
// and the static guide generators (write the links). Only app.js touches `location`; this file takes strings.
//
// Constraint: the URL is hostile input. Nothing here throws; anything that is not a plain week count in range gives
// no pre-fill, so the first-run screen looks exactly as it did before.

import { addDaysISO, exactDayOf } from "./logic.js";

/** Query parameter that carries the plan length in weeks. */
const PLAN_WEEKS_PARAM = "weeks";
/** Query parameter a guide's date form submits; read back by prefillDate. */
export const INTERVIEW_PARAM = "interview";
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
 * The `interview` value when it is an exact real day after `today` and at most MAX_PLAN_WEEKS weeks out, else "".
 * Today is refused: a plan to today has no weeks. ISO days compare correctly as strings.
 */
function interviewDay(params, today) {
  const raw = params.get(INTERVIEW_PARAM);
  if (raw === null || exactDayOf(raw) !== raw) return "";
  return raw > today && raw <= addDaysISO(today, MAX_PLAN_WEEKS * DAYS_PER_WEEK) ? raw : "";
}

/**
 * The interview date to pre-fill for a query string: a valid `interview` day, else the `weeks` day, else "".
 * Never throws.
 *
 * @param {string | null | undefined} search the page's `location.search`.
 * @param {string} today ISO day the form is drawn on.
 */
export function prefillDate(search, today) {
  if (typeof search !== "string") return "";
  const params = new URLSearchParams(search);
  const day = interviewDay(params, today);
  if (day !== "") return day;
  const raw = params.get(PLAN_WEEKS_PARAM);
  if (raw === null || !DIGITS_ONLY.test(raw)) return "";
  const weeks = Number(raw);
  if (weeks < MIN_PLAN_WEEKS || weeks > MAX_PLAN_WEEKS) return "";
  return addDaysISO(today, weeks * DAYS_PER_WEEK);
}

/**
 * The day a returning visitor's link asks to move their interview to, as `{ day }`, or null when there is nothing to
 * offer: no valid `interview` day, or it is the day already saved. A saved date that is not a real day counts as none.
 * Never throws.
 *
 * @param {string | null | undefined} search the page's `location.search`.
 * @param {string | null | undefined} savedDate the saved `targetDate`.
 * @param {string} today ISO day the offer is drawn on.
 */
export function dateMoveOffer(search, savedDate, today) {
  if (typeof search !== "string") return null;
  const day = interviewDay(new URLSearchParams(search), today);
  if (day === "" || day === exactDayOf(savedDate)) return null;
  return { day };
}

/** Query parameter that carries the pattern id a guide's practice link opens. */
export const PATTERN_PARAM = "pattern";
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
