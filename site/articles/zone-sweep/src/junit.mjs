// Reads failing tests out of `node --test --test-reporter=junit` output.
//
// Where this fits: child-runner.mjs feeds each child's stdout here. JUnit over TAP because each leaf test is one
// <testcase> and a failing one carries a `failure` attribute, so suites that merely contain a failure are not double
// counted, and a file that crashes on load still shows as a failing <testcase> named after the file. No XML library:
// the reporter writes one tag per line and only the five predefined entities appear.
// A teaching copy of scripts/lib/junit-failures.mjs.

const TESTCASE_TAG = /^\s*<testcase\b(.*?)\/?>\s*$/;
const attribute = (name) => new RegExp(`(?:^|\\s)${name}="([^"]*)"`);
const NAME = attribute("name");
const FILE = attribute("file");
const FAILURE = / failure="/;
const ENTITIES = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&amp;": "&" };

/** `&amp;` is decoded in the same pass, so `&amp;lt;` stays the literal text `&lt;`. */
const decode = (text) => text.replace(/&(?:lt|gt|quot|apos|amp);/g, (entity) => ENTITIES[entity]);

/** The `<testcase` lines of `xml`, i.e. how many leaf tests reported. */
export function countTestcases(xml) {
  return xml.split("\n").filter((line) => TESTCASE_TAG.test(line)).length;
}

/**
 * The failing leaf tests in `xml`, as `<file>: <name>` (the file's base name keeps a name used in two files apart).
 * @param {string} xml
 * @returns {string[]}
 */
export function parseJunitFailures(xml) {
  const failing = [];
  for (const line of xml.split("\n")) {
    const tag = TESTCASE_TAG.exec(line);
    if (!tag || !FAILURE.test(tag[1])) continue;
    const name = NAME.exec(tag[1]);
    if (!name) continue;
    const file = FILE.exec(tag[1]);
    const base = file ? decode(file[1]).split(/[\\/]/).pop() : null;
    failing.push(base ? `${base}: ${decode(name[1])}` : decode(name[1]));
  }
  return failing;
}
