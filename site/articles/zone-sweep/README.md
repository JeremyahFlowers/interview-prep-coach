# zone-sweep: run a test suite once per time zone and near-midnight instant

Reference notes for the companion sample. Not article prose; the owner writes the post.

A small Node.js folder (built-ins only, no install step) that shows one technique: set `TZ` and a pinned clock in a child
process, run a suite there, and report which tests fail in which scenarios. A UTC-day bug passes a noon UTC run and fails
near local midnight.

Part of [Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/), where the team used the same idea for the app's own tests.

The published copy lives in the public repo's `site/articles/zone-sweep/` folder; `make build` ships it without `OUTLINE.md`, `FACTS.md` and `PROPOSALS.md`.

## Commands

Run from anywhere (paths come from the script's own location). Needs Node 22 or newer.

| Command | Expected | Exit |
|---|---|---|
| `node sweep.mjs` | 7 scenarios, all `PASS`; `Swept 7 scenarios: 7 passed, 0 failed, 0 not run.` | 0 |
| `node sweep.mjs --buggy` | 3 `FAIL` lines; `Swept 7 scenarios: 4 passed, 3 failed, 0 not run.` | 1 |
| `node sweep.mjs --noon --buggy` | 1 scenario, `PASS`; the single noon UTC run misses the bug | 0 |
| `node sweep.mjs --zones=Mars/Base` | message and usage on stderr, no child started | 2 |

Options: `--buggy` (test the UTC-day key), `--noon` (only UTC 12:00 on `--date`), `--date=YYYY-MM-DD` (default
2026-01-15), `--zones=Zone,Zone` (IANA names; default `UTC,America/Los_Angeles,Pacific/Kiritimati`).

## Scenarios

- Per zone: 23:30 the day before `--date` and 00:30 on `--date`, the two sides of one local midnight.
- One daylight-saving probe: `America/New_York` 23:30 on 2026-03-08, the evening the clocks jumped forward.
- Offsets come from `Intl`, never a hard-coded table.

## Files

| File | Responsibility |
|---|---|
| `sweep.mjs` | Composition root; the only file that reads `process`. |
| `src/cli.mjs` | Flags, exit codes (0 ok, 1 failed, 2 bad input), report printing. |
| `src/scenarios.mjs`, `src/zone-time.mjs` | Choose scenarios; turn a zone's wall-clock time into a UTC instant. |
| `src/sweep.mjs` | Run scenarios through an injected runner; group failures by test; word the report. |
| `src/child-runner.mjs` | The only file that starts a process. |
| `src/pinned-clock.mjs`, `src/preload.mjs` | Shift `Date` in the child from `SWEEP_NOW`. |
| `src/junit.mjs` | Read failing tests from `node --test --test-reporter=junit` output. |
| `src/local-day.mjs` | The buggy and the fixed day key. |
| `suite/local-day.check.mjs` | The suite being swept (named `.check.mjs` so no test glob runs it by itself). |
| `OUTLINE.md`, `FACTS.md`, `PROPOSALS.md` | Post outline, sourced fact sheet, two bullet proposals. Not shipped (the build leaves them out). |

Run the folder's own tests from inside it (they start child processes and take tens of seconds):

```
node --test 'test/*.test.mjs' 'test/integration/*.test.mjs'
```

## Decision: why this folder copies code from `scripts/lib/`

- A teaching copy has to run after being copied out alone, so it imports nothing from outside its folder.
- The app's own sweep (`scripts/sweep-zones.mjs`) keeps its richer version; the two are allowed to differ.
- The copies are `src/zone-time.mjs`, `src/junit.mjs`, the failure grouping in `src/sweep.mjs`, and the clock Proxy in
  `src/pinned-clock.mjs`.
- One thing the copy needed that the original did not: the child's environment drops `NODE_TEST_CONTEXT`, or a sweep
  started from inside `node --test` sees no test output.
