import { test } from "node:test";
import assert from "node:assert/strict";
import { makeScheduler } from "../src/schedule.mjs";
import { DEFAULT_INTERVALS_DAYS } from "../src/boxes.mjs";
import { HistoryError, IntervalTableError } from "../src/errors.mjs";

const TODAY = "2026-12-24";
const makeSubject = (intervals = DEFAULT_INTERVALS_DAYS) => makeScheduler(intervals);
const clean = (day) => ({ day, outcome: "solved-clean" });

const HISTORY = [
  clean("2026-12-13"),
  { day: "2026-12-01", outcome: "failed" },
  clean("2026-12-06"),
  clean("2026-12-03"),
  { day: "2026-12-08", outcome: "solved-struggled" },
];

test("test_replay_shuffledHistory_sameAsSorted", () => {
  const s = makeSubject();
  const sorted = [...HISTORY].sort((a, b) => (a.day < b.day ? -1 : 1));
  const reversed = [...HISTORY].reverse();
  assert.deepEqual(s.replay(HISTORY, TODAY), s.replay(sorted, TODAY));
  assert.deepEqual(s.replay(reversed, TODAY), s.replay(sorted, TODAY));
});

test("test_replay_emptyHistory_boxZeroDueToday", () => {
  assert.deepEqual(makeSubject().replay([], TODAY), { box: 0, nextDay: TODAY });
});

test("test_replay_history_schedulesFromLastAttemptNotToday", () => {
  // failed -> 0, clean -> 1, clean -> 2, struggled holds 2, clean -> 3; 7 days after 12-13.
  assert.deepEqual(makeSubject().replay(HISTORY, TODAY), { box: 3, nextDay: "2026-12-20" });
});

test("test_replay_sameDayAttempts_orderDoesNotMatter", () => {
  const a = [clean("2026-12-10"), { day: "2026-12-10", outcome: "failed" }];
  const s = makeSubject();
  assert.deepEqual(s.replay(a, TODAY), s.replay([...a].reverse(), TODAY));
});

test("test_replay_badAttemptDay_throwsHistoryError", () => {
  assert.throws(() => makeSubject().replay([clean("2026-02-30")], TODAY), HistoryError);
  assert.throws(() => makeSubject().replay([{ outcome: "failed" }], TODAY), HistoryError);
});

test("test_replay_notAnArray_throwsHistoryError", () => {
  assert.throws(() => makeSubject().replay("nope", TODAY), HistoryError);
});

test("test_replay_input_isNotMutated", () => {
  const copy = structuredClone(HISTORY);
  makeSubject().replay(HISTORY, TODAY);
  assert.deepEqual(HISTORY, copy);
});

test("test_makeScheduler_emptyTable_throwsIntervalTableError", () => {
  assert.throws(() => makeScheduler([]), IntervalTableError);
});
