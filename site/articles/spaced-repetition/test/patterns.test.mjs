import { test } from "node:test";
import assert from "node:assert/strict";
import { patternRows, scheduleProblems } from "../src/patterns.mjs";

const TODAY = "2026-12-24";
const clean = (day) => ({ day, outcome: "solved-clean" });

/** A stub Scheduler: the schedule for each problem is preset, keyed by its first attempt's day (or "none"). */
function makeSubject(byKey) {
  return { intervals: [0], replay: (attempts) => byKey[attempts[0]?.day ?? "none"] };
}

const STUB = makeSubject({
  "2026-12-01": { box: 1, nextDay: "2026-12-20" }, // due
  "2026-12-02": { box: 2, nextDay: "2027-01-05" }, // not due
  none: { box: 0, nextDay: TODAY }, // due exactly today
});

const PROBLEMS = [
  { id: "a1", pattern: "A", attempts: [clean("2026-12-01")] },
  { id: "b1", pattern: "B", attempts: [clean("2026-12-02")] },
  { id: "c1", pattern: "C", attempts: [] },
];

test("test_patternRows_dueAndNoAttempts_countsRateAndOrder", () => {
  const rows = patternRows(scheduleProblems(PROBLEMS, STUB, TODAY));
  assert.deepEqual(rows.map((r) => r.pattern), ["C", "A", "B"]);
  const [c, a, b] = rows;
  assert.equal(c.due, 1);
  assert.equal(c.cleanRate, null);
  assert.equal(a.due, 1);
  assert.equal(a.cleanRate, 1);
  assert.equal(b.due, 0);
});

test("test_scheduleProblems_nextDayEqualsToday_isDue", () => {
  const [c] = scheduleProblems([PROBLEMS[2]], STUB, TODAY);
  assert.equal(c.due, true);
});

test("test_scheduleProblems_unsortedInput_sortedById", () => {
  const out = scheduleProblems([...PROBLEMS].reverse(), STUB, TODAY);
  assert.deepEqual(out.map((p) => p.id), ["a1", "b1", "c1"]);
});

test("test_patternRows_sameDueAndRate_fallsBackToPatternId", () => {
  const stub = makeSubject({ none: { box: 0, nextDay: "2027-01-01" } });
  const rows = patternRows(
    scheduleProblems(
      [{ id: "1", pattern: "zeta", attempts: [] }, { id: "2", pattern: "alpha", attempts: [] }],
      stub,
      TODAY,
    ),
  );
  assert.deepEqual(rows.map((r) => r.pattern), ["alpha", "zeta"]);
});

test("test_patternRows_lowerCleanRate_comesFirstWhenDueTies", () => {
  const stub = makeSubject({ x: { box: 0, nextDay: TODAY } });
  const mixed = [{ day: "x", outcome: "failed" }, clean("x")];
  const rows = patternRows(
    scheduleProblems(
      [{ id: "1", pattern: "strong", attempts: [clean("x")] }, { id: "2", pattern: "weak", attempts: mixed }],
      stub,
      TODAY,
    ),
  );
  assert.deepEqual(rows.map((r) => r.pattern), ["weak", "strong"]);
});

test("test_patternRows_emptyInput_isEmpty", () => {
  assert.deepEqual(patternRows([]), []);
});
