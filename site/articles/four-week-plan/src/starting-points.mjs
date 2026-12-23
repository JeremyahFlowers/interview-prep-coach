// Where a reader starts from, and how many weeks that honestly needs.
//
// Where this fits: leaf module. The keys, labels and weeksNeeded are copied from STARTING_POINTS in the app's js/prep.js;
// a test in the idea's test/ folder fails if the two tables drift apart.

/** @type {readonly import("./types.mjs").StartingPoint[]} */
export const STARTING_POINTS = Object.freeze([
  Object.freeze({ key: "sharp", label: "Currently sharp", weeksNeeded: 3 }),
  Object.freeze({ key: "rusty", label: "Done this before, gone rusty", weeksNeeded: 6 }),
  Object.freeze({ key: "new", label: "New to data structures and algorithms", weeksNeeded: 12 }),
]);

/** The starting point with this key, or `null`. Matches by equality so `"__proto__"` and `""` find nothing. */
export function startingPointByKey(key) {
  return STARTING_POINTS.find((point) => point.key === key) ?? null;
}
