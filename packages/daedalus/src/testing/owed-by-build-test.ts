// Tests the rule that holds an open build's failing acceptance tests in the green list (owed-by-build.ts), on made
// results, on TAP that `node --test` really printed, and on the real step of the root test runner.
//
// The last tests answer an audit: a wrong body in the skeleton used to stay green, because the words "not built"
// came from the tests' assertion messages. They copy the skeleton and its tests of the build run-again-on-change to a
// temporary folder, swap one body in the copy, and run the copy through the step's own matcher. The skeleton is not edited.
//   node packages/daedalus/src/testing/owed-by-build-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { run, steps, type Step } from "../../../../test.ts";
import { notBuiltMessage, owedByBuild, owedByBuildTap, readTap, type Failure } from "./owed-by-build.ts";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const BUILD = "run-again-on-change";
const holds = owedByBuild(BUILD);
const absent = (name: string): Failure => ({ name, message: notBuiltMessage(BUILD) });

test("a run whose every failure is the thrown not-built error holds, and so does a run where every test passes", () => {
  assert.equal(notBuiltMessage(BUILD), "not built (run-again-on-change)");
  assert.equal(holds({ failures: [absent("a"), absent("b")], crashed: false }), true);
  assert.equal(holds({ failures: [], crashed: false }), true, "every test passing is the build finished, which is green");
});

test("one failure that is not the thrown not-built error is red", () => {
  const wrong: Failure = { name: "b", message: "AssertionError: one reading gets one answer, and got 0" };
  assert.equal(holds({ failures: [absent("a"), wrong], crashed: false }), false);
  assert.equal(holds({ failures: [wrong], crashed: false }), false);
});

test("the message must be the not-built message exactly, of this build", () => {
  for (const message of [
    "not built (run-again-on-change): one reading gets one answer", "AssertionError: not built (run-again-on-change)",
    "not built (section-filter)", "not built", " not built (run-again-on-change)", "",
  ]) assert.equal(holds({ failures: [{ name: "a", message }], crashed: false }), false, `"${message}" does not hold the step`);
});

test("a crash is red, whatever the failures say", () => {
  assert.equal(holds({ failures: [], crashed: true }), false);
  assert.equal(holds({ failures: [absent("a")], crashed: true }), false);
});

/** Runs test files written to a temporary folder with `node --test`, and gives back what the run printed. */
const tapOf = (files: Readonly<Record<string, string>>, entry: string): string => {
  const dir = mkdtempSync(join(tmpdir(), "owed-by-build-"));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
    return spawnSync("node", ["--test", join(dir, entry)], { encoding: "utf8", cwd: root }).stdout;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const head = `import { test } from "node:test";\nimport assert from "node:assert/strict";\nconst body = () => { throw new Error("not built (run-again-on-change)"); };\n`;

test("readTap on a real run: a thrown error gives its message alone, a failed assertion carries its error's name", () => {
  const tap = tapOf({ "a-test.ts": `${head}
test("thrown", () => { body(); });
test("asserted", () => { assert.equal(1, 2, "one is two"); });
test("asserted with the words", () => { assert.fail("not built (run-again-on-change)"); });
test("passes", () => {});
` }, "a-test.ts");
  const got = readTap(tap);
  assert.equal(got.crashed, false, tap);
  assert.deepEqual(got.failures.map((f) => f.name), ["thrown", "asserted", "asserted with the words"]);
  assert.equal(got.failures[0]!.message, "not built (run-again-on-change)");
  assert.match(got.failures[1]!.message, /^AssertionError: one is two/);
  assert.equal(got.failures[2]!.message, "AssertionError: not built (run-again-on-change)");
  assert.equal(holds(got), false, "an assertion that only says the words does not hold the step");
});

test("readTap on a real run: only thrown not-built errors hold, and a run with no failure holds", () => {
  const owed = readTap(tapOf({ "a-test.ts": `${head}test("one", () => { body(); });\ntest("two", () => { body(); });\n` }, "a-test.ts"));
  assert.deepEqual(owed, { failures: [absent("one"), absent("two")], crashed: false });
  assert.equal(holds(owed), true);
  const done = readTap(tapOf({ "a-test.ts": `${head}test("one", () => {});\n` }, "a-test.ts"));
  assert.deepEqual(done, { failures: [], crashed: false });
  assert.equal(holds(done), true);
});

test("readTap on a real run: a file that does not load, an error outside any test and a failed subtest are each red", () => {
  const noLoad = readTap(tapOf({ "a-test.ts": `import "./nothing-here.ts";\n${head}test("one", () => { body(); });\n` }, "a-test.ts"));
  assert.equal(holds(noLoad), false, "a file that does not load");
  const outside = readTap(tapOf({ "a-test.ts": `${head}test("one", () => { body(); });\nsetTimeout(() => { throw new Error("not built (run-again-on-change)"); }, 5);\n` }, "a-test.ts"));
  assert.equal(holds(outside), false, "an error thrown outside any test, even one that says the words");
  const nested = readTap(tapOf({ "a-test.ts": `${head}test("outer", async (t) => { await t.test("inner", () => { body(); }); });\n` }, "a-test.ts"));
  assert.equal(nested.crashed, true, "a failed subtest is not read as its parent's own failure");
  assert.equal(holds(nested), false);
});

test("output that is not a finished TAP run is a crash", () => {
  for (const tap of ["", "TAP version 13\n", "not ok 1 - a\n  ---\n  failureType: 'testCodeFailure'\n  error: 'not built (run-again-on-change)'\n  code: 'ERR_TEST_FAILURE'\n  ...\n"]) {
    assert.equal(readTap(tap).crashed, true);
    assert.equal(owedByBuildTap(BUILD)(tap), false);
  }
  const counted = "not ok 1 - a\n  ---\n  failureType: 'testCodeFailure'\n  error: 'not built (run-again-on-change)'\n  code: 'ERR_TEST_FAILURE'\n  ...\n# tests 1\n# pass 0\n# fail 1\n# cancelled 0\n";
  assert.equal(owedByBuildTap(BUILD)(counted), true);
  assert.equal(owedByBuildTap(BUILD)(counted.replace("# fail 1", "# fail 2")), false, "a failure the output counts and does not show");
  assert.equal(owedByBuildTap(BUILD)(counted.replace("# cancelled 0", "# cancelled 1")), false, "a cancelled test");
});

// The real thing: the step of the root test runner that holds the build run-again-on-change.
const TEST = "packages/naive/src/functions/metamodel/record-changed-test.ts";
const SKELETON = "packages/naive/src/functions/metamodel/record-changed.ts";
const step = steps.find(([, , args]) => args.includes(TEST));

/**
 * The step run on a copy of the skeleton and its tests in a temporary folder, with the same command and the same
 * matcher. Each import of a repository file is turned into that file's address, so the copy reads the real modules.
 * `swap` changes the skeleton's text in the copy.
 */
const runCopy = async (swap: (skeleton: string) => string) => {
  assert.ok(step, `the root test runner has a step that runs ${TEST}`);
  const dir = mkdtempSync(join(tmpdir(), "owed-by-build-"));
  const absolute = (from: string) => (text: string) =>
    text.replace(/from "(\.\.?\/[^"]+)"/g, (whole, to: string) => to === "./record-changed.ts" ? whole : `from "${pathToFileURL(join(root, dirname(from), to)).href}"`);
  try {
    writeFileSync(join(dir, "record-changed.ts"), swap(absolute(SKELETON)(readFileSync(join(root, SKELETON), "utf8"))));
    writeFileSync(join(dir, "record-changed-test.ts"), absolute(TEST)(readFileSync(join(root, TEST), "utf8")));
    const [name, cmd, args, matches] = step;
    const copy: Step = [name, cmd, args.map((a) => a === TEST ? join(dir, "record-changed-test.ts") : a), matches];
    const result = await run(copy, root);
    return { ok: result.ok, run: readTap(result.output) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test("the real step holds on the skeleton as it is: all 12 tests fail, each by the thrown not-built error", async () => {
  const got = await runCopy((s) => s);
  assert.equal(got.run.failures.length, 12);
  assert.deepEqual([...new Set(got.run.failures.map((f) => f.message))], [notBuiltMessage(BUILD)]);
  assert.equal(got.ok, true);
});

test("the real step goes red on a wrong body: owedOnChange telling every reading to run again and overwrite", async () => {
  const empty = /(export function owedOnChange\([^)]*\): readonly Owed\[\] \{\n) {2}throw notBuilt\(\);\n/;
  const wrong = "  return readings.map((r) => ({ _tag: \"RunAgain\" as const, element: r.element, record: change.record, version: change.version, key: `${r.element}:${change.record}:${change.version}`, approved: \"overwrite\" as const }));\n";
  let swapped = false;
  const got = await runCopy((s) => s.replace(empty, (_, open: string) => { swapped = true; return open + wrong; }));
  assert.equal(swapped, true, "the copy's owedOnChange body was swapped");
  assert.equal(got.run.crashed, false);
  const other = got.run.failures.filter((f) => f.message !== notBuiltMessage(BUILD));
  assert.ok(other.length >= 5, `tests fail on their assertions, and ${other.length} did`);
  for (const f of other) assert.match(f.message, /^AssertionError: /, f.name);
  assert.equal(got.ok, false, "a wrong body turns the step red");
});
