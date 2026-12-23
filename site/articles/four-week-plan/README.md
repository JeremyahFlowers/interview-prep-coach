# four-week-plan: what to practise in a four-week coding interview run-up

Reference notes for the companion sample. Not article prose; the owner writes the post.

A small Node.js folder (built-ins only, no install step) that prints, week by week, what the app's own rule says to
practise in a four-week coding interview run-up, and whether four weeks is enough: yes if you are sharp, 2 weeks short if
you are rusty, 8 weeks short if you are new to data structures and algorithms.

Part of [Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/), the app that uses this rule for its own schedule.

The published copy lives in the public repo's `site/articles/four-week-plan/` folder; `make build` ships it without
anything beyond the entry script, this README and the `.mjs` files under `src/` and `test/`.

## Commands

Run from anywhere. Needs Node 22 or newer. The script never reads a clock, so output is the same on every run and in any
`TZ`.

| Command | Expected | Exit |
|---|---|---|
| `node plan.mjs` | Four week rows from 2026-12-28 for `rusty`, then `Verdict: 2 weeks short.` | 0 |
| `node plan.mjs --start=2026-12-28 --from=rusty` | Same text as above | 0 |
| `node plan.mjs --from=sharp` | The same four rows, then `Verdict: enough.` | 0 |
| `node plan.mjs --from=new --interview=2027-03-22` | Twelve week rows, then `Verdict: enough.` | 0 |
| `node plan.mjs --start=2026-02-30` | Message and usage on stderr, nothing on stdout | 2 |
| `node plan.mjs --from=expert` | Message and usage on stderr, nothing on stdout | 2 |

Options, all optional: `--start=YYYY-MM-DD` (default 2026-12-28), `--interview=YYYY-MM-DD` (default 28 days after the
start; it must be after the start and at most 728 days after it) and `--from=sharp|rusty|new` (default `rusty`, the app's
own default). An empty value is an error.

## The phase rule

| Phase | When it applies |
|---|---|
| Foundations | Less than 40% of the run-up has passed. One pattern at a time. |
| Mixed practice | From 40% up to 75%. Patterns interleaved. |
| Simulation | From 75%, and always in the last two weeks. Random, timed, spoken aloud. |

For a 28-day run-up that is Foundations on days 0 to 11, Mixed practice on days 12 and 13, and Simulation from day 14 on.
So the first half of four weeks is foundations, the last two weeks are simulation, and mixed practice is only a day or
two. That is what the app does today and this page shows it as it is. Days are counted from the start day; the interview
day itself is the event and gets no row. A week can hold two or three phases, and the row names each one and the day it
starts.

## Is four weeks enough

| Starting point | Weeks needed | Four weeks |
|---|---|---|
| Currently sharp | 3 | enough |
| Done this before, gone rusty | 6 | 2 weeks short |
| New to data structures and algorithms | 12 | 8 weeks short |

The run-up counts in whole weeks, rounded up, the way the app counts the weeks until an interview. The weeks needed are
the app's own table, not a measurement. A shorter run-up is not made longer by compressing it.

## Files

| File | Responsibility |
|---|---|
| `plan.mjs` | Composition root; the only file that reads `process`. |
| `src/cli.mjs` | Flags, defaults, exit codes (0 ok, 2 bad input), running the pipeline. |
| `src/phases.mjs` | The phase rule and its thresholds, passed in as a value. |
| `src/weeks.mjs` | Week rows and the verdict. Depends on a "phase on this day" function, not on the rule. |
| `src/starting-points.mjs` | The three starting points and the weeks each needs. |
| `src/report.mjs` | Turns the rows and verdict into text. |
| `src/days.mjs` | Real-day check and day arithmetic in UTC. |
| `src/errors.mjs`, `src/types.mjs` | Typed error; JSDoc shapes. |
| `test/` | `node:test` tests, including `integration/entry.test.mjs`, which runs the script under two time zones. |

Run the folder's own tests from inside it:

```
node --test 'test/*.test.mjs' 'test/integration/*.test.mjs'
```

## Decision: why this folder copies code from `js/`

- A teaching copy has to run after being copied out alone, so it imports nothing from outside its folder.
- The app keeps its own version (`prepPhase` and `STARTING_POINTS` in `js/prep.js`); a test in the app's `test/` folder
  compares the two on every day of several run-ups, so this page cannot drift from the app.
- Difference on purpose: day arithmetic here is in UTC, so the output is the same in every time zone; the app counts
  local days.
