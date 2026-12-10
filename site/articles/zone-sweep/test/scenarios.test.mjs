import { test } from "node:test";
import assert from "node:assert/strict";
import { AFTER_MIDNIGHT, BEFORE_MIDNIGHT, DEFAULT_DATE, DEFAULT_ZONES, DST_PROBE, buildScenarios, noonScenario } from "../src/scenarios.mjs";
import { SweepArgumentError } from "../src/errors.mjs";

/** The wall clock a zone shows at an ISO instant, as HH:MM. */
function wallClock(instant, zone) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(instant));
}
const localDate = (instant, zone) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(instant));

test("test_buildScenarios_twoZonesFixedDate_returnsFiveExactScenarios", () => {
  const scenarios = buildScenarios({ date: "2026-01-15", zones: ["UTC", "Asia/Tokyo"] });
  assert.equal(scenarios.length, 5);
  assert.deepEqual(scenarios.map((s) => s.zone), ["UTC", "UTC", "Asia/Tokyo", "Asia/Tokyo", "America/New_York"]);
  assert.deepEqual(scenarios.map((s) => s.instant), [
    "2026-01-14T23:30:00Z", "2026-01-15T00:30:00Z", "2026-01-14T14:30:00Z", "2026-01-14T15:30:00Z", "2026-03-09T03:30:00Z",
  ]);
  const clocks = scenarios.slice(0, 4).map((s) => wallClock(s.instant, s.zone));
  assert.deepEqual(clocks, [BEFORE_MIDNIGHT, AFTER_MIDNIGHT, BEFORE_MIDNIGHT, AFTER_MIDNIGHT]);
});

test("test_buildScenarios_anyDate_includesNewYorkProbeOnSpringForwardDay", () => {
  for (const date of ["2026-01-15", "2027-06-01"]) {
    const probe = buildScenarios({ date, zones: ["UTC"] }).at(-1);
    assert.equal(probe.zone, DST_PROBE.zone);
    assert.equal(localDate(probe.instant, probe.zone), DST_PROBE.date);
    assert.equal(probe.instant, "2026-03-09T03:30:00Z");
  }
});

test("test_buildScenarios_labels_nameZoneTimeAndLocalDay", () => {
  const [before, after] = buildScenarios({ date: "2026-01-15", zones: ["UTC"] });
  assert.equal(before.label, "UTC 23:30 (2026-01-14)");
  assert.equal(after.label, "UTC 00:30 (2026-01-15)");
});

test("test_buildScenarios_emptyZones_throwsArgumentError", () => {
  assert.throws(() => buildScenarios({ date: "2026-01-15", zones: [] }), SweepArgumentError);
});

test("test_buildScenarios_unknownZone_throwsArgumentErrorNamingZone", () => {
  assert.throws(() => buildScenarios({ date: "2026-01-15", zones: ["Mars/Base"] }), /Mars\/Base/);
});

test("test_buildScenarios_malformedDate_throwsArgumentError", () => {
  assert.throws(() => buildScenarios({ date: "15/01/2026", zones: ["UTC"] }), SweepArgumentError);
});

test("test_buildScenarios_impossibleDate_throwsArgumentError", () => {
  assert.throws(() => buildScenarios({ date: "2026-02-30", zones: ["UTC"] }), SweepArgumentError);
});

test("test_noonScenario_date_isUtcTwelveHundred", () => {
  assert.deepEqual(noonScenario("2026-01-15"), { label: "UTC 12:00 (2026-01-15)", zone: "UTC", instant: "2026-01-15T12:00:00Z" });
  assert.throws(() => noonScenario("nope"), SweepArgumentError);
});

test("test_defaults_defaultZones_giveSevenScenarios", () => {
  assert.equal(buildScenarios({ date: DEFAULT_DATE, zones: DEFAULT_ZONES }).length, 7);
});

// Intl accepts any letter case, but a child's TZ on a case-sensitive tz database (Linux) silently falls back to UTC.
test("test_buildScenarios_zoneInWrongCase_usesCanonicalSpellingForTheChild", () => {
  const scenarios = buildScenarios({ date: "2026-01-15", zones: ["america/los_angeles", "utc"] });
  assert.deepEqual(scenarios.slice(0, 4).map((s) => s.zone), ["America/Los_Angeles", "America/Los_Angeles", "UTC", "UTC"]);
  assert.match(scenarios[0].label, /^America\/Los_Angeles 23:30/);
});

test("test_buildScenarios_zoneAlias_keepsTheNameTheUserGave", () => {
  assert.equal(buildScenarios({ date: "2026-01-15", zones: ["Asia/Calcutta"] })[0].zone, "Asia/Calcutta");
});
