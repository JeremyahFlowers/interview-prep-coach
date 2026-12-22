import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_INTERVALS_DAYS, checkIntervals, nextBox } from "../src/boxes.mjs";
import { IntervalTableError } from "../src/errors.mjs";

const BOX_COUNT = 6;

// [outcome, box before, box after]
const CASES = [
  ["solved-clean", 0, 1], ["solved-clean", 2, 3], ["solved-clean", 5, 5],
  ["solved-struggled", 0, 0], ["solved-struggled", 2, 2], ["solved-struggled", 5, 5],
  ["ran-out-of-time", 0, 0], ["ran-out-of-time", 2, 1], ["ran-out-of-time", 5, 4],
  ["failed", 0, 0], ["failed", 2, 0], ["failed", 5, 0],
  ["something-else", 2, 2],
];

for (const [outcome, before, after] of CASES) {
  test(`test_nextBox_${outcome}AtBox${before}_goesToBox${after}`, () => {
    assert.equal(nextBox(before, outcome, BOX_COUNT), after);
  });
}

test("test_checkIntervals_badTables_throwIntervalTableError", () => {
  for (const bad of [[], [0, 3, 1], [0, 1.5], [-1], "0,1"]) {
    assert.throws(() => checkIntervals(bad), IntervalTableError, JSON.stringify(bad));
  }
});

test("test_checkIntervals_validTables_areAccepted", () => {
  assert.deepEqual([...checkIntervals([0])], [0]);
  assert.deepEqual([...checkIntervals([0, 1, 1])], [0, 1, 1]);
});

test("test_checkIntervals_result_isFrozenCopy", () => {
  const input = [0, 1];
  const out = checkIntervals(input);
  assert.ok(Object.isFrozen(out));
  assert.notEqual(out, input);
});

test("test_defaultIntervals_matchTheApp", () => {
  assert.deepEqual([...DEFAULT_INTERVALS_DAYS], [0, 1, 3, 7, 16, 35]);
});
