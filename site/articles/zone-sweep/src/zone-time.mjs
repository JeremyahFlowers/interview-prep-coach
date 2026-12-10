// Turns "this wall-clock time on this date in this IANA zone" into the UTC instant it names.
//
// Where this fits: scenarios.mjs needs the instant at which a zone's clock reads 23:30 or 00:30 so the sweep can start
// the suite's clock there. Pure: Intl is the only dependency. Intl rather than a table of offsets, because a table
// goes stale at the next daylight-saving law change and would be wrong exactly on the days the sweep exists to try.
// A teaching copy of scripts/lib/zone-time.mjs, trimmed so this folder runs after being copied out alone.

import { SweepArgumentError } from "./errors.mjs";

const MS_PER_HOUR = 3_600_000;
/** A zone's offset never changes twice within a day of a given moment, so +/- one day sees both sides of a change. */
const OFFSET_PROBE_MS = 24 * MS_PER_HOUR;
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_OF_DAY = /^([01]\d|2[0-3]):([0-5]\d)$/;

const show = (value) => (typeof value === "string" ? JSON.stringify(value) : String(value));

/** One formatter per zone: building a DateTimeFormat is the expensive part, and offsets are read several times. */
const formatters = new Map();

/** @throws {SweepArgumentError} when Intl does not know the zone. */
function formatterFor(zone) {
  if (typeof zone !== "string" || zone === "") throw new SweepArgumentError(`time zone must be an IANA name such as "Asia/Kolkata", got ${show(zone)}`);
  // Intl accepts "+05:30" but a child's TZ does not read it the same way and quietly runs in another zone.
  if (/^[+-]/.test(zone)) throw new SweepArgumentError(`time zone must be an IANA name, not a fixed offset, got ${show(zone)}`);
  let formatter = formatters.get(zone);
  if (!formatter) {
    try {
      formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: zone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23",
      });
    } catch (cause) {
      throw new SweepArgumentError(`unknown time zone ${show(zone)}`, { cause });
    }
    formatters.set(zone, formatter);
  }
  return formatter;
}

/** Milliseconds the zone's clock is ahead of UTC at `instantMs` (negative when behind). */
function offsetAt(instantMs, formatter) {
  const parts = Object.fromEntries(formatter.formatToParts(new Date(instantMs)).map((p) => [p.type, Number(p.value)]));
  const shown = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return shown - Math.floor(instantMs / 1000) * 1000;
}

/** Throws unless `dateISO` is a real YYYY-MM-DD calendar day. */
export function assertRealDate(dateISO) {
  const date = typeof dateISO === "string" ? DATE_ONLY.exec(dateISO) : null;
  const ms = date ? Date.UTC(Number(date[1]), Number(date[2]) - 1, Number(date[3])) : Number.NaN;
  // Date.UTC rolls "2026-02-30" over to March; reading the date back catches it.
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== dateISO) {
    throw new SweepArgumentError(`date must be a real YYYY-MM-DD date, got ${show(dateISO)}`);
  }
  return ms;
}

/** Throws unless `zone` is an IANA name Intl knows. */
export function assertKnownZone(zone) {
  formatterFor(zone);
}

/**
 * The zone spelled as the tz database spells it when the caller only got the letter case wrong; any other name (an
 * alias such as "Asia/Calcutta") is returned as given. Intl ignores case but a child's TZ may not, and a TZ it cannot
 * read makes the child run in UTC without saying so.
 * @throws {SweepArgumentError} when Intl does not know the zone.
 */
export function canonicalZoneName(zone) {
  const resolved = formatterFor(zone).resolvedOptions().timeZone;
  return resolved.toLowerCase() === zone.toLowerCase() ? resolved : zone;
}

/**
 * The UTC instant at which `zone`'s clock reads `timeOfDay` on `dateISO`, as `YYYY-MM-DDTHH:MM:SSZ`.
 *
 * Two times a year a zone's clock makes that ambiguous, and one answer is chosen so a scenario is repeatable:
 * a skipped time (spring forward) gives the instant as if the skip had not happened; a repeated time (autumn) gives
 * the first occurrence.
 * @throws {SweepArgumentError} for a malformed or impossible date, a malformed time of day, or an unknown zone.
 */
export function localInstant(dateISO, timeOfDay, zone) {
  const formatter = formatterFor(zone);
  const time = typeof timeOfDay === "string" ? TIME_OF_DAY.exec(timeOfDay) : null;
  if (!time) throw new SweepArgumentError(`time of day must be HH:MM from 00:00 to 23:59, got ${show(timeOfDay)}`);
  const wall = assertRealDate(dateISO) + (Number(time[1]) * 60 + Number(time[2])) * 60_000;
  const offsetBefore = offsetAt(wall - OFFSET_PROBE_MS, formatter);
  const offsetAfter = offsetAt(wall + OFFSET_PROBE_MS, formatter);
  const matching = [...new Set([offsetBefore, offsetAfter])]
    .map((offset) => wall - offset)
    .filter((instant) => offsetAt(instant, formatter) === wall - instant);
  const instant = matching.length > 0 ? Math.min(...matching) : wall - offsetBefore;
  return new Date(instant).toISOString().replace(".000Z", "Z");
}
