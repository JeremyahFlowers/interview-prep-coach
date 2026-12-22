# spaced-repetition: Leitner boxes per problem, rolled up by pattern

Reference notes for the companion sample. Not article prose; the owner writes the post.

A small Node.js folder (built-ins only, no install step) that shows one technique: each problem sits in a Leitner box
that moves on every attempt, the next review day is counted from the last attempt, and the problems are rolled up by
pattern so you can see which pattern to practise first.

Part of [Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/), the app that uses this rule for its own schedule.

The published copy lives in the public repo's `site/articles/spaced-repetition/` folder; `make build` ships it without
anything beyond the entry script, this README and the `.mjs` files under `src/` and `test/`.

## Commands

Run from anywhere. Needs Node 22 or newer. The script never reads a clock, so output is the same on every run and in any
`TZ`.

| Command | Expected | Exit |
|---|---|---|
| `node schedule.mjs` | The worked example on 2026-12-24: 7 problems, 4 pattern rows, `Practise first: two-pointers` | 0 |
| `node schedule.mjs --today=2026-12-24` | Same text as above | 0 |
| `node schedule.mjs --today=2026-13-01` | Message and usage on stderr, nothing on stdout | 2 |
| `node schedule.mjs --nope` | Message and usage on stderr, nothing on stdout | 2 |

Option: `--today=YYYY-MM-DD` (default 2026-12-24, the day the example is built around). An empty value is an error.

## The box rule

| Outcome | Effect on the box |
|---|---|
| `solved-clean` | up one, capped at the last box |
| `solved-struggled` | stays |
| `ran-out-of-time` | back one, floor 0 |
| `failed` | reset to 0 |
| anything else | stays |

Default days to wait by box: `0, 1, 3, 7, 16, 35`. The table must be non-empty, whole numbers >= 0, never going down;
otherwise `IntervalTableError`. The next review day is the **last attempt's day** plus that box's interval, not today
plus it, so a late correction cannot push a review further out. No history means box 0, due on `today`.

## Which pattern comes first

Rows sort by (1) more due problems first, (2) lower clean-solve rate first, where no attempts counts as lowest, then
(3) pattern id. A due problem is a refresher the schedule says you are about to forget. Among patterns with the same
count, the one you solve cleanly least often is the weaker technique, and an untried pattern is the least known.

## Same-day attempts

Attempts are sorted by day, then by the outcome's position in the table above (unknown outcomes last), so the result
depends only on which attempts exist, never on their order. The app keeps input order for ties; the two are allowed to
differ.

## Files

| File | Responsibility |
|---|---|
| `schedule.mjs` | Composition root; the only file that reads `process`. |
| `src/cli.mjs` | Flags, exit codes (0 ok, 2 bad input), running the pipeline. |
| `src/boxes.mjs` | The outcome table, default intervals, interval-table check, `nextBox`. |
| `src/schedule.mjs` | `makeScheduler`: replays one problem's history. |
| `src/patterns.mjs` | Due flags per problem, roll-up and order per pattern. Depends on the scheduler's shape only. |
| `src/report.mjs` | Turns the rows into text. |
| `src/history.mjs` | The fixed worked example. |
| `src/days.mjs` | Real-day check and day arithmetic in UTC. |
| `src/errors.mjs`, `src/types.mjs` | Typed errors; JSDoc shapes. |
| `test/` | `node:test` tests, including `integration/entry.test.mjs`, which runs the script under two time zones. |

Run the folder's own tests from inside it:

```
node --test 'test/*.test.mjs' 'test/integration/*.test.mjs'
```

## Decision: why this folder copies code from `js/`

- A teaching copy has to run after being copied out alone, so it imports nothing from outside its folder.
- The app keeps its own version (`js/logic.js`, `js/seed.js`); the two are allowed to differ.
- The copies are the outcome table and `nextBox`, the replay from the last attempt (`recomputeSchedule`) and the default
  intervals.
- Differences on purpose: a stricter interval table, a fixed order for same-day attempts, and day arithmetic in UTC.
