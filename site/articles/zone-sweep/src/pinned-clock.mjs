// Moves the clock for a whole child run while letting it keep ticking.
//
// Where this fits: preload.mjs calls this inside each child test run, and child-runner.mjs sets the variable it reads.
// A frozen clock would break any test that waits on real time; a shifted one keeps both working. Pure of the real
// global: installPinnedNow takes the object to patch and the "real" clock to read, so tests drive a fake clock.
// A teaching copy of test/support/clock-shift.js.

import { SweepArgumentError } from "./errors.mjs";

/** The environment variable that names the instant the child should believe it is. */
export const PINNED_NOW_VARIABLE = "SWEEP_NOW";
const PINNED_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/**
 * Epoch milliseconds for the variable's value, or null when unset (the clock is left alone). Throws rather than
 * falling back to the real clock: a typo that ran the suite on today's date would look like a passing sweep.
 * @throws {SweepArgumentError}
 */
export function parsePinnedNow(value) {
  if (value === undefined) return null;
  const text = String(value);
  const ms = PINNED_INSTANT.test(text) ? Date.parse(text) : Number.NaN;
  // Date.parse rolls an impossible day over, so the value must read back unchanged.
  if (Number.isNaN(ms) || new Date(ms).toISOString().replace(".000Z", "Z") !== text) {
    throw new SweepArgumentError(`${PINNED_NOW_VARIABLE} must look like 2026-03-04T12:00:00Z, got ${JSON.stringify(value)}`);
  }
  return ms;
}

/**
 * Replaces `target.Date` so `new Date()` and `Date.now()` report `nowMs` at install time and then advance with
 * `realNow`. Every other form (`new Date(x)`, `Date.UTC`, `instanceof Date`) is the real Date's own. A Proxy rather
 * than a subclass so the prototype is unchanged.
 */
export function installPinnedNow(target, nowMs, realNow) {
  const offset = nowMs - realNow();
  const shiftedNow = () => realNow() + offset;
  target.Date = new Proxy(target.Date, {
    construct: (RealDate, args, newTarget) => Reflect.construct(RealDate, args.length === 0 ? [shiftedNow()] : args, newTarget),
    get: (RealDate, key) => (key === "now" ? shiftedNow : Reflect.get(RealDate, key, RealDate)),
  });
}
