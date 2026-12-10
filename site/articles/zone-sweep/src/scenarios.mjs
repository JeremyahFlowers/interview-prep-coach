// Chooses the (time zone, instant) scenarios a sweep runs.
//
// Where this fits: the CLI asks for scenarios, the sweep runs them. Pure: no clock, environment or child process.
// Half an hour either side of local midnight is where "the UTC day" and "the local day" disagree, and a noon UTC run
// (what most CI does) is where they never do.

import { assertRealDate, canonicalZoneName, localInstant } from "./zone-time.mjs";
import { SweepArgumentError } from "./errors.mjs";

export const DEFAULT_DATE = "2026-01-15";
export const DEFAULT_ZONES = Object.freeze(["UTC", "America/Los_Angeles", "Pacific/Kiritimati"]);
export const BEFORE_MIDNIGHT = "23:30";
export const AFTER_MIDNIGHT = "00:30";
export const UTC_NOON = "12:00";
/** The evening of the US spring-forward day: its offset differs from the morning's, and it is near midnight. */
export const DST_PROBE = Object.freeze({ zone: "America/New_York", date: "2026-03-08", time: BEFORE_MIDNIGHT });

const MS_PER_DAY = 86_400_000;

/** The calendar day before `dateISO` (a real YYYY-MM-DD). */
function dayBefore(dateISO) {
  return new Date(Date.parse(`${dateISO}T00:00:00Z`) - MS_PER_DAY).toISOString().slice(0, 10);
}

const scenario = (zone, date, time) => ({ label: `${zone} ${time} (${date})`, zone, instant: localInstant(date, time, zone) });

/**
 * Two scenarios per zone, either side of the midnight that starts `date`, then the daylight-saving probe.
 * @param {{date: string, zones: readonly string[]}} input
 * @returns {import("./types.mjs").Scenario[]}
 * @throws {SweepArgumentError} for a malformed date, an empty zone list or an unknown zone.
 */
export function buildScenarios({ date, zones }) {
  assertRealDate(date);
  if (!Array.isArray(zones) || zones.length === 0) throw new SweepArgumentError("at least one time zone is required");
  const names = zones.map(canonicalZoneName);
  const evening = dayBefore(date);
  return [
    ...names.flatMap((zone) => [scenario(zone, evening, BEFORE_MIDNIGHT), scenario(zone, date, AFTER_MIDNIGHT)]),
    scenario(DST_PROBE.zone, DST_PROBE.date, DST_PROBE.time),
  ];
}

/** The one scenario a typical CI run is: UTC at noon on `date`. */
export function noonScenario(date) {
  assertRealDate(date);
  return scenario("UTC", date, UTC_NOON);
}
