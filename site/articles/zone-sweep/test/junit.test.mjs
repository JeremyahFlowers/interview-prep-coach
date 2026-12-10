import { test } from "node:test";
import assert from "node:assert/strict";
import { countTestcases, parseJunitFailures } from "../src/junit.mjs";

const xml = (...lines) => `<?xml version="1.0"?>\n<testsuites>\n${lines.join("\n")}\n</testsuites>\n`;

test("test_parseJunitFailures_failingAndPassingCase_returnsOnlyFailing", () => {
  const input = xml('  <testcase name="ok" time="0" classname="test"/>', '  <testcase name="bad" time="0" classname="test" failure="x">', "  </testcase>");
  assert.deepEqual(parseJunitFailures(input), ["bad"]);
});

test("test_parseJunitFailures_fileAttribute_prefixesBaseName", () => {
  const input = xml('  <testcase name="bad" file="/a/b/local-day.check.mjs" failure="x">');
  assert.deepEqual(parseJunitFailures(input), ["local-day.check.mjs: bad"]);
});

test("test_parseJunitFailures_entities_decodeOnceSoAmpLtStaysLiteral", () => {
  const input = xml('  <testcase name="a &amp;lt; b &lt;c&gt;" failure="x">');
  assert.deepEqual(parseJunitFailures(input), ["a &lt; b <c>"]);
});

test("test_parseJunitFailures_emptyInput_returnsEmpty", () => {
  assert.deepEqual(parseJunitFailures(""), []);
});

test("test_countTestcases_mixedCases_countsEach", () => {
  assert.equal(countTestcases(xml('  <testcase name="a"/>', '  <testcase name="b" failure="x">')), 2);
  assert.equal(countTestcases(""), 0);
});
