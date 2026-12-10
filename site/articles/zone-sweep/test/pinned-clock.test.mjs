import { test } from "node:test";
import assert from "node:assert/strict";
import { PINNED_NOW_VARIABLE, installPinnedNow, parsePinnedNow } from "../src/pinned-clock.mjs";
import { SweepArgumentError } from "../src/errors.mjs";

test("test_parsePinnedNow_unset_returnsNull", () => {
  assert.equal(parsePinnedNow(undefined), null);
});

test("test_parsePinnedNow_validInstant_returnsEpochMs", () => {
  assert.equal(parsePinnedNow("2026-01-15T00:30:00Z"), Date.UTC(2026, 0, 15, 0, 30));
});

test("test_parsePinnedNow_badValues_throwNamingTheVariable", () => {
  for (const bad of ["", "2026-01-15", "2026-02-30T00:00:00Z", "yesterday", "2026-01-15T00:30:00+01:00"]) {
    assert.throws(() => parsePinnedNow(bad), (e) => e instanceof SweepArgumentError && e.message.includes(PINNED_NOW_VARIABLE));
  }
});

test("test_installPinnedNow_fakeClock_startsAtPinnedInstantAndAdvances", () => {
  let real = 1_000;
  const target = { Date };
  installPinnedNow(target, 5_000_000, () => real);
  assert.equal(target.Date.now(), 5_000_000);
  assert.equal(new target.Date().getTime(), 5_000_000);
  real += 250;
  assert.equal(target.Date.now(), 5_000_250);
});

test("test_installPinnedNow_otherForms_areUntouched", () => {
  const target = { Date };
  installPinnedNow(target, 5_000_000, () => 0);
  assert.equal(new target.Date(0).getTime(), 0);
  assert.equal(target.Date.UTC(1970, 0, 1), 0);
  assert.ok(new target.Date() instanceof Date);
});
