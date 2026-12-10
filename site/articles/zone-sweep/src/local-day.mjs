// Two ways to name "today" as YYYY-MM-DD: the buggy one and the fixed one.
//
// Where this fits: the suite being swept (suite/local-day.check.mjs) tests whichever one SWEEP_IMPL picks. Pure: each
// takes a Date and reads nothing else.

const pad = (value, width) => String(value).padStart(width, "0");

/** Buggy: names the UTC day. Right for a machine in UTC and for most of the day elsewhere; wrong near local midnight. */
export function utcDayKey(date) {
  return date.toISOString().slice(0, 10);
}

/** Fixed: names the day on the machine's own calendar, which is what "today" means to the person using it. */
export function localDayKey(date) {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** The implementations a sweep can select by name. */
export const DAY_KEY_IMPLEMENTATIONS = Object.freeze({ buggy: utcDayKey, fixed: localDayKey });
