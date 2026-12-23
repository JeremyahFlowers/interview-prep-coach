// The expected output of `node plan.mjs --start=2026-12-28 --from=rusty`, shared by the CLI and entry-script tests.
// Named without `.test.` so no test glob runs it.
export const GOLDEN = `Run-up: 2026-12-28 to the interview on 2027-01-25 (28 days, 4 weeks)
Starting point: Done this before, gone rusty (needs 6 weeks)

Week 1  2026-12-28 to 2027-01-03  Foundations
Week 2  2027-01-04 to 2027-01-10  Foundations, then Mixed practice from 2027-01-09
Week 3  2027-01-11 to 2027-01-17  Simulation
Week 4  2027-01-18 to 2027-01-24  Simulation

Verdict: 2 weeks short. Done this before, gone rusty needs 6 weeks; this run-up has 4.
`;
