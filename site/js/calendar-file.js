// Turns the saved plan into one iCalendar (.ics) file: a weekly all-day entry on each planned study day, up to the day
// before the interview, plus one entry on the interview day, each linking back to the app.
//
// Where it fits: a pure module between the readers (prep.js for the date, week.js for the week) and the Settings view,
// which is the only place the real clock, the real address and the download meet it. No DOM, no clock, no network, so
// the same state and the same `today` always give the same bytes.
//
// Constraints (RFC 5545): CRLF line ends; content lines folded at 75 octets, a continuation starting with one space;
// TEXT values escape \ ; , and newlines; DTEND is exclusive; UNTIL has DTSTART's value type (a DATE) and is inclusive.
// Whether calendar apps expand the weekly rule and replace entries by UID as intended is unverified.

import { addDaysISO, exactDayOf } from "./logic.js";
import { APP_NAME } from "./app-name.js";
import { interviewDay, interviewPassed } from "./prep.js";
import { DAYS, dayKeyOf, dayWorkWords, weekConfigured, weekPlan } from "./week.js";

/** Why no file can be made. */
export const CALENDAR_REFUSAL = Object.freeze({ noDate: "no_date", passed: "passed" });

const CRLF = "\r\n";
const LINE_OCTETS = 75;
const FILE_TYPE = "text/calendar";
const UID_SUFFIX = "@interview-prep-coach";
const INTERVIEW_UID_KEY = "interview";
const INTERVIEW_SUMMARY = "Interview day";
const STUDY_SUMMARY_PREFIX = "Interview prep: ";
const STUDY_SENTENCE = `Today's study plan from ${APP_NAME}. Open it here:`;
const INTERVIEW_SENTENCE = "Good luck. Your plan and notes are here:";
const HTTP_PROTOCOLS = new Set(["http:", "https:"]);
const WEEK_LENGTH = DAYS.length;
const encoder = new TextEncoder();

/** `2027-01-15` → `20270115`. */
const compactDay = (iso) => iso.replaceAll("-", "");

/** RFC 5545 §3.3.11 TEXT escaping; the backslash goes first so the others are not doubled. */
const escapeText = (text) => String(text)
  .replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,").replace(/\r\n|\r|\n/g, "\\n");

/** Folds one content line at LINE_OCTETS octets, never inside a multi-octet character (§3.1). */
function foldLine(line) {
  const out = [];
  let current = "";
  let used = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    if (used + size > LINE_OCTETS) {
      out.push(current);
      current = " ";
      used = 1;
    }
    current += ch;
    used += size;
  }
  out.push(current);
  return out.join(CRLF);
}

/** The first date on or after `today` that falls on weekday `key`. */
function firstOnOrAfter(today, key) {
  const index = (k) => DAYS.findIndex((d) => d.key === k);
  return addDaysISO(today, (index(key) - index(dayKeyOf(today)) + WEEK_LENGTH) % WEEK_LENGTH);
}

/** Lines for one all-day entry; `rrule` is the full RRULE value or null. */
function eventLines({ uid, stamp, start, summary, description, rrule }) {
  return [
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compactDay(start)}`,
    `DTEND;VALUE=DATE:${compactDay(addDaysISO(start, 1))}`,
    ...(rrule ? [`RRULE:${rrule}`] : []),
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    "END:VEVENT",
  ];
}

const describe = (sentence, appAddress) => (appAddress ? `${sentence} ${appAddress}` : sentence);

/** origin + pathname of a Location-like object, or "" when it has no http(s) origin (so no query, hash or file path). */
export function appAddressOf(location) {
  if (!location || !HTTP_PROTOCOLS.has(location.protocol)) return "";
  return `${location.origin ?? ""}${location.pathname ?? ""}`;
}

/**
 * The study-days calendar for the saved plan, as of `today`.
 * @param {object} state      the saved state (read only; never mutated)
 * @param {string} today      ISO day, injected (the view passes todayISO())
 * @param {string} appAddress what each entry links back to ("" for none)
 * @returns {{ ok: true, text: string, filename: string, type: string, studyDays: number }
 *         | { ok: false, reason: "no_date" | "passed" }}
 */
export function calendarFile(state, today, appAddress) {
  const day = interviewDay(state);
  const now = exactDayOf(today);
  if (!day || !now) return { ok: false, reason: CALENDAR_REFUSAL.noDate };
  if (interviewPassed(state, now)) return { ok: false, reason: CALENDAR_REFUSAL.passed };

  // A week nobody set up is the default shape; writing a plan they never chose into their calendar would be worse than none.
  const days = weekConfigured(state) ? weekPlan(state).days : [];
  const stamp = `${compactDay(now)}T000000Z`;
  const interviewCompact = compactDay(day);
  const until = compactDay(addDaysISO(day, -1));

  const events = [];
  for (const { key } of DAYS) {
    const words = dayWorkWords(days.find((d) => d?.day === key));
    if (!words) continue;
    const start = firstOnOrAfter(now, key);
    if (start >= day) continue;
    events.push(eventLines({
      uid: `${key}-${interviewCompact}${UID_SUFFIX}`, stamp, start,
      summary: `${STUDY_SUMMARY_PREFIX}${words}`, description: describe(STUDY_SENTENCE, appAddress),
      rrule: `FREQ=WEEKLY;UNTIL=${until}`,
    }));
  }
  const studyDays = events.length;
  events.push(eventLines({
    uid: `${INTERVIEW_UID_KEY}-${interviewCompact}${UID_SUFFIX}`, stamp, start: day,
    summary: INTERVIEW_SUMMARY, description: describe(INTERVIEW_SENTENCE, appAddress), rrule: null,
  }));

  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//${APP_NAME}//Study days//EN`, "CALSCALE:GREGORIAN", ...events.flat(), "END:VCALENDAR"];
  return { ok: true, text: lines.map(foldLine).join(CRLF) + CRLF, filename: `interview-prep-${day}.ics`, type: FILE_TYPE, studyDays };
}
