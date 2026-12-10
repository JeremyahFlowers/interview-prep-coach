import { test } from "node:test";
import assert from "node:assert/strict";
import { EXIT, USAGE, parseCliArgs, runCli } from "../src/cli.mjs";
import { SweepArgumentError } from "../src/errors.mjs";

/** runCli over a stub runner factory that records the impl and the scenarios it was asked to run. */
function makeSubject({ failing = [] } = {}) {
  const captured = { impls: [], ran: [], out: "", err: "" };
  const createRunner = (impl) => {
    captured.impls.push(impl);
    return (scenario) => (captured.ran.push(scenario), failing);
  };
  const call = (argv) => runCli({ argv, createRunner, write: (t) => (captured.out += t), writeError: (t) => (captured.err += t) });
  return { captured, call };
}

test("test_runCli_defaultArgs_runsSevenScenariosWithFixedImpl", async () => {
  const { captured, call } = makeSubject();
  assert.equal(await call([]), EXIT.ok);
  assert.equal(captured.ran.length, 7);
  assert.deepEqual(captured.impls, ["fixed"]);
});

test("test_runCli_buggyFlag_selectsBuggyImpl", async () => {
  const { captured, call } = makeSubject();
  await call(["--buggy"]);
  assert.deepEqual(captured.impls, ["buggy"]);
});

test("test_runCli_noonFlag_runsOneUtcNoonScenario", async () => {
  const { captured, call } = makeSubject();
  await call(["--noon"]);
  assert.deepEqual(captured.ran.map((s) => s.instant), ["2026-01-15T12:00:00Z"]);
});

test("test_runCli_zonesFlag_buildsTwoPerZonePlusProbe", async () => {
  const { captured, call } = makeSubject();
  await call(["--zones=UTC"]);
  assert.equal(captured.ran.length, 3);
});

test("test_runCli_dateFlag_movesTheMidnight", async () => {
  const { captured, call } = makeSubject();
  await call(["--zones=UTC", "--date=2026-06-01"]);
  assert.equal(captured.ran[0].instant, "2026-05-31T23:30:00Z");
});

test("test_runCli_failingTest_returnsFailedExit", async () => {
  const { captured, call } = makeSubject({ failing: ["t"] });
  assert.equal(await call([]), EXIT.failed);
  assert.match(captured.out, /Failing tests:/);
});

for (const [name, argv, expected] of [
  ["unknownZone", ["--zones=Mars/Base"], /Mars\/Base/],
  ["malformedDate", ["--date=15-01-2026"], /15-01-2026/],
  ["unknownFlag", ["--nope"], /nope/],
  ["emptyZones", ["--zones="], /zone/],
  ["positionalArgument", ["extra"], /extra/],
  ["missingFlagValue", ["--date"], /date/],
]) {
  test(`test_runCli_${name}_writesTypedMessageAndUsageReturnsTwo`, async () => {
    const { captured, call } = makeSubject();
    assert.equal(await call(argv), EXIT.usage);
    assert.match(captured.err, expected);
    assert.ok(captured.err.includes(USAGE));
    assert.equal(captured.impls.length, 0, "no runner is created for bad input");
    assert.equal(captured.out, "");
    assert.throws(() => parseCliArgs(argv), SweepArgumentError);
  });
}

test("test_parseCliArgs_validFlags_returnsImplAndScenarios", () => {
  const parsed = parseCliArgs(["--buggy", "--zones=UTC, Asia/Tokyo"]);
  assert.equal(parsed.impl, "buggy");
  assert.equal(parsed.scenarios.length, 5);
});
