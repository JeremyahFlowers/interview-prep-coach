// Replays one problem's attempt history into its Leitner box and next review day.
//
// Where this fits: the only producer of a `Scheduler`; pattern code receives it by injection. Like the app's
// recomputeSchedule it schedules from the LAST attempt's day, not from today, so a late correction cannot push the
// next review further out.
import { checkIntervals, nextBox, OUTCOMES } from "./boxes.mjs";
import { addDays, parseDay } from "./days.mjs";
import { HistoryError } from "./errors.mjs";

const UNKNOWN_OUTCOME_RANK = OUTCOMES.length;

function outcomeRank(outcome) {
  const i = OUTCOMES.findIndex((o) => o.value === outcome);
  return i === -1 ? UNKNOWN_OUTCOME_RANK : i;
}

/**
 * Same-day attempts are ordered by outcome so the result depends only on WHICH attempts exist, never their input order.
 * (The app keeps input order for ties; the README notes the difference.)
 */
function byDayThenOutcome(a, b) {
  if (a.day !== b.day) return a.day < b.day ? -1 : 1;
  return outcomeRank(a.outcome) - outcomeRank(b.outcome);
}

/**
 * Builds a frozen scheduler over a validated copy of the interval table.
 * @param {readonly number[]} intervals
 * @returns {import("./types.mjs").Scheduler}
 * @throws {IntervalTableError}
 */
export function makeScheduler(intervals) {
  const table = checkIntervals(intervals);

  function replay(attempts, today) {
    if (!Array.isArray(attempts)) throw new HistoryError("attempts must be an array");
    for (const attempt of attempts) {
      if (parseDay(attempt?.day) === null) {
        throw new HistoryError(`attempt day is not a real YYYY-MM-DD day: ${String(attempt?.day)}`);
      }
    }
    const ordered = [...attempts].sort(byDayThenOutcome);
    let box = 0;
    for (const attempt of ordered) box = nextBox(box, attempt.outcome, table.length);
    const last = ordered.at(-1);
    return { box, nextDay: last ? addDays(last.day, table[box]) : today };
  }

  return Object.freeze({ intervals: table, replay });
}
