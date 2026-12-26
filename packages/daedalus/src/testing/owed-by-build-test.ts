// Tests the rule that holds an open build's failing acceptance tests in the green list (owed-by-build.ts). Three
// layers: the rule on runs written by hand, the reading of what `node --test` really prints for small test files
// written to a temporary folder, and the real step of the root test runner for each open build in BUILDS, run as it
// stands and run again with bodies that answer wrongly.
//
// The last layer answers an audit: a wrong body in a skeleton used to stay green, because the words "not built" came
// from the tests' assertion messages. The wrong body is given to the run by a module hook, so no file of the
// repository is written. A row whose skeleton file is not in this checkout is skipped and says so, because each open
// build's skeleton arrives with its own pull request.
//   node packages/daedalus/src/testing/owed-by-build-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { run, steps, type Step } from "../../../../test.ts";
import { notBuiltMessage, owedByBuild, owedByBuildTap, readTap, type Failure, type TestRun } from "./owed-by-build.ts";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "owed-by-build-"));
after(() => rmSync(dir, { recursive: true, force: true }));

// A run of `node --test` started inside a test file that `node --test` itself runs is told so by this variable and
// then prints no TAP, so every run started here starts without it.
delete process.env["NODE_TEST_CONTEXT"];

const thrown = (name: string, build = "x"): Failure => ({ name, message: notBuiltMessage(build) });
const holds = owedByBuild("x");

test("a run whose every failure is the thrown not-built error holds, and so does a run where every test passes", () => {
  assert.equal(notBuiltMessage("run-again-on-change"), "not built (run-again-on-change)");
  assert.equal(holds({ failures: [thrown("a"), thrown("b")], crashed: false }), true);
  assert.equal(holds({ failures: [], crashed: false }), true, "every test passing is the build finished, which is green");
});

test("one failure that is not the thrown not-built error is red, whatever its words", () => {
  const red = (message: string) => holds({ failures: [thrown("a"), { name: "b", message }], crashed: false });
  assert.equal(red("AssertionError: the store was asked for every record"), false, "an assertion");
  assert.equal(red(`AssertionError: ${notBuiltMessage("x")}`), false, "an assertion that says not built is still an assertion");
  assert.equal(red(`${notBuiltMessage("x")}: the section reads every record`), false, "the words at the front of a longer message");
  assert.equal(red("Cannot read properties of undefined (reading 'rule')"), false, "any other throw");
  assert.equal(red(notBuiltMessage("another-build")), false, "another build's not-built error");
  assert.equal(red("not built"), false, "the words with no build");
  assert.equal(red(` ${notBuiltMessage("x")}`), false, "a space in front");
  assert.equal(red(""), false, "no message at all");
  assert.equal(holds({ failures: [{ name: "b", message: "AssertionError: one reading gets one answer, and got 0" }], crashed: false }), false, "alone");
});

test("a crash is red, even when every failure it shows is the not-built error", () => {
  assert.equal(holds({ failures: [], crashed: true }), false);
  assert.equal(holds({ failures: [thrown("a")], crashed: true }), false);
});

// What node really prints. Each file is written to the temporary folder and run with `node --test`.
const HEAD = 'import { test, describe, before } from "node:test";\nimport assert from "node:assert/strict";\n';
const tapOf = (name: string, body: string): string => {
  const file = join(dir, `${name}-test.mjs`);
  writeFileSync(file, HEAD + body);
  return spawnSync("node", ["--test", "--test-reporter=tap", file], { cwd: dir, encoding: "utf8" }).stdout;
};
const OWED = 'test("a", () => { throw new Error("not built (x)"); });\ntest("b", () => { throw new Error("not built (x)"); });\n';

test("node's own output: tests that throw the not-built error hold, read by name and message", () => {
  const tap = tapOf("owed", OWED);
  assert.deepEqual(readTap(tap), { failures: [thrown("a"), thrown("b")], crashed: false } satisfies TestRun);
  assert.equal(owedByBuildTap("x")(tap), true);
  assert.equal(owedByBuildTap("y")(tap), false, "the same run is not owed by another build");
});

test("node's own output: every test passing holds, and a passing or skipped test beside an owed one holds", () => {
  assert.deepEqual(readTap(tapOf("done", 'test("a", () => {});\n')), { failures: [], crashed: false });
  assert.equal(owedByBuildTap("x")(tapOf("partly", `${OWED}test("c", () => {});\n`)), true);
  assert.equal(owedByBuildTap("x")(tapOf("skipped", `${OWED}test("c", { skip: "later" }, () => { assert.fail("never run"); });\n`)), true);
});

test("node's own output: one failed assertion is red, and its message cannot pass for a thrown error", () => {
  const plain = readTap(tapOf("assertion", `${OWED}test("c", () => { assert.equal(1, 2, "the section reads every record"); });\n`));
  assert.equal(plain.crashed, false);
  assert.match(plain.failures[2]?.message ?? "", /^AssertionError: the section reads every record/);
  assert.equal(holds(plain), false);
  // The hole the audit found: an assertion whose message is the phrase, at its front or as the whole of it.
  const whole = readTap(tapOf("whole", `${OWED}test("c", () => { assert.fail("not built (x)"); });\n`));
  assert.deepEqual(whole, { failures: [thrown("a"), thrown("b"), { name: "c", message: "AssertionError: not built (x)" }], crashed: false });
  assert.equal(holds(whole), false, "an assertion that only says the words does not hold the step");
  assert.equal(owedByBuildTap("x")(tapOf("front", `${OWED}test("c", () => { assert.equal(1, 2, "not built (x): the section reads every record"); });\n`)), false);
  assert.equal(owedByBuildTap("x")(tapOf("lines", `${OWED}test("c", () => { assert.deepEqual([1], [2], "not built (x)"); });\n`)), false);
});

test("node's own output: any other throw is red, and an error with a name of its own carries it in front", () => {
  const typed = readTap(tapOf("throw", `${OWED}test("c", () => { throw new TypeError("not built (x)"); });\n`));
  assert.equal(typed.failures[2]?.message, "TypeError: not built (x)");
  assert.equal(holds(typed), false);
  assert.equal(owedByBuildTap("x")(tapOf("longer", `${OWED}test("c", () => { throw new Error("not built (x), and more"); });\n`)), false);
  assert.equal(owedByBuildTap("x")(tapOf("other", `${OWED}test("c", () => { throw new Error("no rule of undefined"); });\n`)), false);
});

test("node's own output: a run that is not flat tests each ending by its own code is a crash, and red", () => {
  const crashes: Readonly<Record<string, string>> = {
    "a missing import": `import "./not-here.mjs";\n${OWED}`,
    "a throw beside the tests": `${OWED}throw new Error("not built (x)");\n`,
    "a throw after the tests ended": `${OWED}setTimeout(() => { throw new Error("not built (x)"); }, 5);\n`,
    "an exit inside a test": `${OWED}test("c", () => { process.exit(3); });\n`,
    "no test at all": "",
    "a failed test inside a suite": 'describe("s", () => { test("in a suite", () => { throw new Error("not built (x)"); }); });\n',
    "a failed test inside a test": 'test("outer", async (t) => { await t.test("in a test", () => { throw new Error("not built (x)"); }); });\n',
    "a failed hook": `before(() => { throw new Error("not built (x)"); });\n${OWED}`,
    "a test that never ends": `${OWED}test("c", () => new Promise(() => {}));\n`,
    "a failing test marked todo": `${OWED}test("c", { todo: true }, () => { throw new Error("not built (x)"); });\n`,
    "a test that prints": `${OWED}test("c", () => { console.log("not built (x)"); throw new Error("not built (x)"); });\n`,
  };
  for (const [what, body] of Object.entries(crashes)) {
    const tap = tapOf(`crash-${what.replaceAll(" ", "-")}`, body);
    assert.equal(readTap(tap).crashed, true, `${what}: ${tap}`);
    assert.equal(owedByBuildTap("x")(tap), false, what);
  }
});

test("output that is not a finished TAP run is a crash", () => {
  const one = "not ok 1 - a\n  ---\n  failureType: 'testCodeFailure'\n  error: 'not built (x)'\n  code: 'ERR_TEST_FAILURE'\n  ...\n";
  for (const tap of ["", "TAP version 13\n", one, tapOf("owed-cut", OWED).split("\n# tests ")[0] ?? ""]) {
    assert.equal(readTap(tap).crashed, true, tap);
    assert.equal(owedByBuildTap("x")(tap), false);
  }
  const counted = `${one}# tests 1\n# pass 0\n# fail 1\n# cancelled 0\n`;
  assert.equal(owedByBuildTap("x")(counted), true);
  assert.equal(owedByBuildTap("x")(counted.replaceAll("\n", "\r\n")), true, "the same run with Windows line ends");
  assert.equal(owedByBuildTap("x")(counted.replace("# fail 1", "# fail 2")), false, "a failure the output counts and does not show");
  assert.equal(owedByBuildTap("x")(counted.replace("# cancelled 0", "# cancelled 1")), false, "a cancelled test");
  assert.equal(owedByBuildTap("x")(counted.replace("# cancelled 0\n", "")), false, "no count of cancelled tests");
  assert.equal(owedByBuildTap("x")(counted.replace("# tests 1", "# tests 0")), false, "no test counted");
  assert.equal(owedByBuildTap("x")(counted.replace("  error: 'not built (x)'\n", "")), false, "a failure with no error to read");
  assert.equal(owedByBuildTap("x")(counted.replace("testCodeFailure", "subtestsFailed")), false, "a failure that is not the test's own code throwing");
  assert.equal(owedByBuildTap("x")(counted.replace("  error:", "  exitCode: 1\n  error:")), false, "a failure with an exit code");
  assert.equal(owedByBuildTap("x")(`${counted}# Error: not built (x)\n`), false, "the runner saying something outside a test");
});

// The real thing. One row per open build whose acceptance tests the root test runner holds with `owedByBuildTap`: the
// file of its frozen tests, which finds its step in test.ts, the file of its skeleton, and the wrong builds. A wrong
// build swaps bodies of the skeleton for bodies that answer, and answer wrongly, and names one test that must then
// fail on an assertion.
interface Swap { readonly find: string; readonly put: string }
interface Wrong { readonly what: string; readonly swaps: readonly Swap[]; readonly fails: string }
interface Build { readonly build: string; readonly tests: string; readonly skeleton: string; readonly wrong: readonly Wrong[] }
const body = (signature: string, put: string): Swap => ({ find: `${signature} {\n  throw notBuilt();`, put: `${signature} {\n  ${put}` });
const BUILDS: readonly Build[] = [
  {
    build: "run-again-on-change",
    tests: "packages/naive/src/functions/metamodel/record-changed-test.ts",
    skeleton: "packages/naive/src/functions/metamodel/record-changed.ts",
    wrong: [
      {
        what: "owedOnChange tells every reading to run again and overwrite",
        swaps: [body("export function owedOnChange(change: RecordChange, readings: readonly Reading[]): readonly Owed[]", 'return readings.map((r) => ({ _tag: "RunAgain" as const, element: r.element, record: change.record, version: change.version, key: `${r.element}:${change.record}:${change.version}`, approved: "overwrite" as const }));')],
        fails: "silence: an input that states nothing is raised at the next gate, never passed over",
      },
    ],
  },
  {
    build: "section-filter",
    tests: "packages/naive/src/engine/document-selection-test.ts",
    skeleton: "packages/naive/src/engine/document-selection.ts",
    wrong: [
      {
        what: "selectionOf gives every section a selection with no condition",
        swaps: [body("export function selectionOf(section: SelectingSection, type: string, model: Model): Selection | null", "return { type, fixed: [], bound: [] };")],
        fails: "(a) privacy: a document for Test Client A reads Test Client A's engagements and no other client's",
      },
      {
        what: "the rules answer that nothing is wrong and the render never reads them, so the copy still shows the other partner's sale",
        swaps: [
          body("export function subjectOf(record: DocumentRecord | null): SubjectOf", 'return { _tag: "NoSubject", why: "no-document-record" };'),
          body("): readonly Finding[]", "return [];"),
          body("export function refusalFor(kind: SelectingKind, subject: SubjectOf, findings: readonly Finding[]): Refusal | null", "return null;"),
        ],
        fails: "(a) privacy, a real render: the partner program for one test partner does not show what another test partner referred",
      },
      {
        what: "the rule refuses the render and the render writes the copy all the same",
        swaps: [
          body("export function subjectOf(record: DocumentRecord | null): SubjectOf", 'return { _tag: "NoSubject", why: "no-document-record" };'),
          body("): readonly Finding[]", "return [];"),
          body("export function refusalFor(kind: SelectingKind, subject: SubjectOf, findings: readonly Finding[]): Refusal | null", 'return { rule: "unbound-outside-section", message: "a test" };'),
        ],
        fails: "(a) privacy, a real render: the partner program for one test partner does not show what another test partner referred",
      },
    ],
  },
];

/**
 * The build's step with a module hook in front: when the run loads the skeleton, the bodies are swapped in its source
 * before node reads it. The hook refuses a body it does not find, so a swap can never quietly do nothing.
 */
const withWrong = ([name, cmd, args, matches]: Step, b: Build, w: Wrong, n: number): Step => {
  const hooks = join(dir, `hooks-${b.build}-${n}.mjs`);
  writeFileSync(hooks, [
    `const skeleton = ${JSON.stringify(pathToFileURL(join(root, b.skeleton)).href)};`,
    `const swaps = ${JSON.stringify(w.swaps)};`,
    "export async function load(url, context, nextLoad) {",
    "  const got = await nextLoad(url, context);",
    "  if (url !== skeleton) return got;",
    "  let source = String(got.source);",
    "  for (const { find, put } of swaps) {",
    "    if (!source.includes(find)) throw new Error('the body to swap is not in ' + url + ': ' + find);",
    "    source = source.replace(find, put);",
    "  }",
    "  return { ...got, source };",
    "}",
    "",
  ].join("\n"));
  const register = join(dir, `register-${b.build}-${n}.mjs`);
  writeFileSync(register, `import { register } from "node:module";\nregister(${JSON.stringify(pathToFileURL(hooks).href)});\n`);
  return [name, cmd, ["--import", pathToFileURL(register).href, ...args], matches];
};

for (const b of BUILDS) {
  if (!existsSync(join(root, b.skeleton))) {
    test(`${b.build}: its skeleton ${b.skeleton} is not in this checkout, so its step is not run here`, { skip: `no ${b.skeleton}: the build ${b.build} is not on this branch` }, () => {});
    continue;
  }
  const step = steps.find(([, , args]) => args.includes(b.tests));

  test(`${b.build}: the root test runner has its step, a \`node --test\` run printing TAP and judged by this build's rule`, () => {
    assert.ok(step, `no step of test.ts runs ${b.tests}`);
    const [, cmd, args, matches] = step;
    assert.deepEqual([cmd, ...args], ["node", "--test", "--test-reporter=tap", b.tests]);
    assert.ok(matches, "the step has no matcher, so its exit code would turn it red until the build is done");
    assert.equal(matches(tapOf(`owed-${b.build}`, OWED.replaceAll("(x)", `(${b.build})`))), true, "it holds on this build's not-built error");
    assert.equal(matches(tapOf("owed-x", OWED)), false, "and not on another build's");
  });

  test(`${b.build}: the real step holds as it stands, every test failing by the thrown not-built error or passing`, async () => {
    assert.ok(step);
    const result = await run(step, root);
    const got = readTap(result.output);
    assert.equal(got.crashed, false, result.output);
    assert.deepEqual(got.failures.filter((f) => f.message !== notBuiltMessage(b.build)), [], "a failure that is not the not-built error");
    assert.equal(result.ok, true);
  });

  b.wrong.forEach((w, n) => {
    test(`${b.build}: the real step goes red on a wrong body (${w.what})`, async () => {
      assert.ok(step);
      const result = await run(withWrong(step, b, w, n), root);
      const got = readTap(result.output);
      assert.equal(got.crashed, false, `the wrong body must fail tests, not stop the file: ${result.output}`);
      const wrong = got.failures.filter((f) => f.message !== notBuiltMessage(b.build));
      assert.equal(wrong.every((f) => f.message.startsWith("AssertionError: ")), true, `the wrong body fails assertions: ${JSON.stringify(wrong)}`);
      assert.equal(wrong.some((f) => f.name === w.fails), true, `"${w.fails}" did not fail on an assertion: ${JSON.stringify(got.failures)}`);
      assert.equal(result.ok, false, "a wrong body turns the step red");
    });
  });
}
