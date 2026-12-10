import { test } from "node:test";
import assert from "node:assert/strict";
import { assertKnownZone, assertRealDate, canonicalZoneName, localInstant } from "../src/zone-time.mjs";
import { SweepArgumentError } from "../src/errors.mjs";

test("test_localInstant_utc_returnsSameWallClock", () => {
  assert.equal(localInstant("2026-01-15", "12:00", "UTC"), "2026-01-15T12:00:00Z");
});

test("test_localInstant_zoneBehindUtc_addsOffset", () => {
  assert.equal(localInstant("2026-01-14", "23:30", "America/Los_Angeles"), "2026-01-15T07:30:00Z");
});

test("test_localInstant_halfHourZone_usesHalfHourOffset", () => {
  assert.equal(localInstant("2026-01-15", "12:00", "Asia/Kolkata"), "2026-01-15T06:30:00Z");
});

test("test_localInstant_skippedTime_givesInstantAsIfNoSkip", () => {
  assert.equal(localInstant("2026-03-08", "02:30", "America/New_York"), "2026-03-08T07:30:00Z");
});

test("test_localInstant_repeatedTime_givesFirstOccurrence", () => {
  assert.equal(localInstant("2026-11-01", "01:30", "America/New_York"), "2026-11-01T05:30:00Z");
});

test("test_localInstant_badZone_throwsArgumentErrorQuotingValue", () => {
  for (const zone of ["Mars/Base", "+05:30", "", undefined]) {
    assert.throws(() => localInstant("2026-01-15", "12:00", zone), (e) => e instanceof SweepArgumentError && e.message.includes(String(zone ?? "undefined")));
  }
});

test("test_localInstant_badDate_throwsArgumentErrorQuotingValue", () => {
  for (const date of ["2026-02-30", "2026-1-5", "", 20260115]) {
    assert.throws(() => localInstant(date, "12:00", "UTC"), (e) => e instanceof SweepArgumentError && e.message.includes(String(date)));
  }
});

test("test_localInstant_badTimeOfDay_throwsArgumentError", () => {
  for (const time of ["24:00", "9:00", "", null]) {
    assert.throws(() => localInstant("2026-01-15", time, "UTC"), SweepArgumentError);
  }
});

test("test_assertRealDate_realDay_returnsMidnightUtcMs", () => {
  assert.equal(assertRealDate("2026-01-15"), Date.UTC(2026, 0, 15));
});

test("test_assertKnownZone_unknownZone_throws", () => {
  assert.doesNotThrow(() => assertKnownZone("Asia/Tokyo"));
  assert.throws(() => assertKnownZone("Nowhere/Land"), SweepArgumentError);
});

test("test_canonicalZoneName_wrongCase_returnsIanaSpelling", () => {
  assert.equal(canonicalZoneName("america/los_angeles"), "America/Los_Angeles");
  assert.equal(canonicalZoneName("Asia/Calcutta"), "Asia/Calcutta");
  assert.throws(() => canonicalZoneName("Nowhere/Land"), SweepArgumentError);
});
