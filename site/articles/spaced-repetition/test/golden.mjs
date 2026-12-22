// The expected output of `node schedule.mjs --today=2026-12-24`, shared by the CLI and entry-script tests.
// Named without `.test.` so no test glob runs it.
export const GOLDEN = `Spaced repetition by pattern on 2026-12-24 (box intervals: 0, 1, 3, 7, 16, 35 days)

Problems:
  container-water (two-pointers): box 1, next 2026-12-23, due
  first-bad-version (binary-search): box 3, next 2026-12-27, not due
  longest-substring (sliding-window): box 4, next 2027-01-02, not due
  min-window (sliding-window): box 1, next 2026-12-22, due
  number-of-islands (graphs): box 0, next 2026-12-24, due
  pair-sum (two-pointers): box 3, next 2026-12-20, due
  search-rotated (binary-search): box 2, next 2026-12-25, not due

Patterns:
> two-pointers: 2 of 2 problems due, 5 attempts, 80% clean
  graphs: 1 of 1 problems due, 0 attempts, no attempts yet
  sliding-window: 1 of 2 problems due, 7 attempts, 71% clean
  binary-search: 0 of 2 problems due, 5 attempts, 100% clean

Practise first: two-pointers
`;
