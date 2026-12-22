import { test } from "node:test";
import assert from "node:assert/strict";
import { formatReport } from "../src/report.mjs";

const row = (pattern, cleanRate) => ({ pattern, problems: 1, due: 1, attempts: cleanRate === null ? 0 : 3, cleanRate });
const makeSubject = (rows) => formatReport({ today: "2026-12-24", intervals: [0, 1], schedules: [], rows });

test("test_formatReport_rows_marksFirstAndNamesIt", () => {
  const text = makeSubject([row("a", 0.5), row("b", 1)]);
  assert.equal(text.split("\n").filter((l) => l.startsWith(">")).length, 1);
  assert.match(text, /^> a: /m);
  assert.match(text, /Practise first: a\n$/);
});

test("test_formatReport_nullRate_printsNoAttemptsYet", () => {
  assert.match(makeSubject([row("a", null)]), /no attempts yet/);
});

test("test_formatReport_twoThirds_roundsTo67", () => {
  assert.match(makeSubject([row("a", 2 / 3)]), /67% clean/);
});

test("test_formatReport_noRows_saysNothingYet", () => {
  assert.match(makeSubject([]), /Practise first: nothing yet\n$/);
});
