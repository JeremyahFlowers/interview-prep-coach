// The fixed worked example the entry script prints: 7 problems across 4 patterns.
//
// Where this fits: sample data only, read by schedule.mjs. Attempts of `pair-sum` are deliberately out of order to
// show that the replay sorts them. Every outcome appears at least once, and `min-window` shows "back" at box 0.

const clean = (day) => ({ day, outcome: "solved-clean" });

function deepFreeze(value) {
  for (const inner of Object.values(value)) if (typeof inner === "object" && inner !== null) deepFreeze(inner);
  return Object.freeze(value);
}

/** @type {readonly import("./types.mjs").Problem[]} */
export const WORKED_EXAMPLE = deepFreeze([
  {
    id: "pair-sum",
    pattern: "two-pointers",
    attempts: [clean("2026-12-13"), { day: "2026-12-01", outcome: "failed" }, clean("2026-12-06"), clean("2026-12-03")],
  },
  { id: "container-water", pattern: "two-pointers", attempts: [clean("2026-12-22")] },
  {
    id: "longest-substring",
    pattern: "sliding-window",
    attempts: [clean("2026-12-02"), clean("2026-12-05"), clean("2026-12-09"), clean("2026-12-17")],
  },
  {
    id: "min-window",
    pattern: "sliding-window",
    attempts: [
      { day: "2026-12-15", outcome: "ran-out-of-time" },
      { day: "2026-12-18", outcome: "solved-struggled" },
      clean("2026-12-21"),
    ],
  },
  { id: "first-bad-version", pattern: "binary-search", attempts: [clean("2026-12-10"), clean("2026-12-12"), clean("2026-12-20")] },
  { id: "search-rotated", pattern: "binary-search", attempts: [clean("2026-12-21"), clean("2026-12-22")] },
  { id: "number-of-islands", pattern: "graphs", attempts: [] },
]);
