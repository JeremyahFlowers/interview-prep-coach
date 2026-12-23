import { test } from "node:test";
import assert from "node:assert/strict";
import { STARTING_POINTS, startingPointByKey } from "../src/starting-points.mjs";

test("test_startingPointByKey_eachKey_returnsItsPoint", () => {
  for (const point of STARTING_POINTS) assert.equal(startingPointByKey(point.key), point);
  assert.deepEqual(STARTING_POINTS.map((p) => p.key), ["sharp", "rusty", "new"]);
});

test("test_startingPointByKey_unknownEmptyOrInherited_returnsNull", () => {
  for (const key of ["expert", "", "__proto__", "constructor", undefined]) {
    assert.equal(startingPointByKey(key), null, String(key));
  }
});

test("test_startingPoints_table_isFrozen", () => {
  assert.ok(Object.isFrozen(STARTING_POINTS));
  assert.ok(STARTING_POINTS.every(Object.isFrozen));
});
