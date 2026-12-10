// The suite being swept: asserts a day key names the machine's local calendar day.
//
// Where this fits: child-runner.mjs runs this file once per scenario with TZ and SWEEP_NOW set, and SWEEP_IMPL picking
// the buggy or fixed key. Named `.check.mjs`, not `.test.mjs`, so no test glob runs it outside a sweep (run bare, it
// uses the real clock and the machine's zone and proves nothing).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DAY_KEY_IMPLEMENTATIONS } from "../src/local-day.mjs";
import { IMPL_VARIABLE } from "../src/child-runner.mjs";

const impl = process.env[IMPL_VARIABLE] ?? "fixed";
const dayKey = DAY_KEY_IMPLEMENTATIONS[impl];
// Fail at load: an unknown name must not quietly test the fixed one.
if (!dayKey) throw new Error(`${IMPL_VARIABLE} must be one of ${Object.keys(DAY_KEY_IMPLEMENTATIONS).join(", ")}, got ${JSON.stringify(impl)}`);

test("dayKey names the local calendar day", () => {
  const now = new Date();
  const expected = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n, i) => String(n).padStart(i === 0 ? 4 : 2, "0")).join("-");
  assert.equal(dayKey(now), expected);
});
