// The step of an open build's acceptance tests (owed-by-build.ts): it holds while every failing test failed by the
// thrown not-built error and when every test passes, and anything else is red. Three layers: the rule on a run written
// by hand, the reading of what `node --test` really prints for small test files written to a temporary folder, and
// the real acceptance tests of each open build in BUILDS, run as they are and run again with one body that answers
// wrongly. The wrong body is given to that run by a module hook, so no file of the repository is written.
//
//   node --test packages/daedalus/src/testing/owed-by-build-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import { notBuilt, owedByBuild, owedInTap, readTap, type Run } from "./owed-by-build.ts";

const root = new URL("../../../..", import.meta.url).pathname.replace(/\/$/, "");
const dir = mkdtempSync(join(tmpdir(), "owed-by-build-"));
after(() => rmSync(dir, { recursive: true, force: true }));

// A run of `node --test` started inside a test is told so by this variable and then prints no TAP, so each run here
// starts without it.
const { NODE_TEST_CONTEXT: _inATest, ...outside } = process.env;

const thrown = (name: string, build = "x") => ({ name, message: notBuilt(build) });
const holds = owedByBuild("x");

test("every failure by the thrown not-built error holds, and so does no failure at all", () => {
  assert.equal(holds({ failures: [thrown("a"), thrown("b")], crashed: false }), true);
  assert.equal(holds({ failures: [], crashed: false }), true, "a build that is done passes every test");
});

test("one failure that is not the thrown not-built error is red, whatever its words", () => {
  const red = (message: string) => holds({ failures: [thrown("a"), { name: "b", message }], crashed: false });
  assert.equal(red("AssertionError: the store was asked for every record"), false, "an assertion");
  assert.equal(red(`AssertionError: ${notBuilt("x")}`), false, "an assertion that says not built is still an assertion");
  assert.equal(red(`${notBuilt("x")}: the section reads every record`), false, "the words at the front of a longer message");
  assert.equal(red("Cannot read properties of undefined (reading 'rule')"), false, "any other throw");
  assert.equal(red(notBuilt("another-build")), false, "another build's not-built error");
  assert.equal(red(""), false, "no message at all");
});

test("a crash is red, even when every failure it shows is the not-built error", () => {
  assert.equal(holds({ failures: [], crashed: true }), false);
  assert.equal(holds({ failures: [thrown("a")], crashed: true }), false);
});

// What node really prints. Each file is written to the temporary folder and run with `node --test`.
const HEAD = 'import { test, describe } from "node:test";\nimport assert from "node:assert/strict";\n';
const tapOf = (name: string, body: string, env: Readonly<Record<string, string>> = {}): string => {
  const file = join(dir, `${name}-test.mjs`);
  writeFileSync(file, HEAD + body);
  return spawnSync("node", ["--test", "--test-reporter=tap", file], { cwd: dir, encoding: "utf8", env: { ...outside, ...env } }).stdout;
};
const OWED = 'test("a", () => { throw new Error("not built (x)"); });\ntest("b", () => { throw new Error("not built (x)"); });\n';

test("node's own output: tests that throw the not-built error hold, read by name and message", () => {
  const tap = tapOf("owed", OWED);
  assert.deepEqual(readTap(tap), { failures: [thrown("a"), thrown("b")], crashed: false } satisfies Run);
  assert.equal(owedInTap("x")(tap), true);
  assert.equal(owedInTap("y")(tap), false, "the same run is not owed by another build");
});

test("node's own output: every test passing holds, and a passing test beside an owed one holds", () => {
  assert.deepEqual(readTap(tapOf("done", 'test("a", () => {});\n')), { failures: [], crashed: false });
  assert.equal(owedInTap("x")(tapOf("partly", `${OWED}test("c", () => {});\n`)), true);
});

test("node's own output: one failed assertion is red, and its message cannot pass for a thrown error", () => {
  const plain = tapOf("assertion", `${OWED}test("c", () => { assert.equal(1, 2, "the section reads every record"); });\n`);
  assert.equal(readTap(plain).crashed, false);
  assert.equal(readTap(plain).failures[2]?.message.startsWith("AssertionError: the section reads every record"), true, JSON.stringify(readTap(plain).failures[2]));
  assert.equal(owedInTap("x")(plain), false);
  // The hole the audit found: an assertion whose message is the phrase, at its front or as the whole of it.
  assert.equal(owedInTap("x")(tapOf("front", `${OWED}test("c", () => { assert.equal(1, 2, "not built (x): the section reads every record"); });\n`)), false);
  assert.equal(owedInTap("x")(tapOf("whole", `${OWED}test("c", () => { assert.fail("not built (x)"); });\n`)), false);
  assert.equal(owedInTap("x")(tapOf("lines", `${OWED}test("c", () => { assert.deepEqual([1], [2], "not built (x)"); });\n`)), false);
});

test("node's own output: any other throw is red", () => {
  assert.equal(owedInTap("x")(tapOf("throw", `${OWED}test("c", () => { throw new TypeError("no rule of undefined"); });\n`)), false);
  assert.equal(owedInTap("x")(tapOf("longer", `${OWED}test("c", () => { throw new Error("not built (x), and more"); });\n`)), false);
});

test("node's own output: a test inside a suite or inside another test is read itself, and its parent is not a failure of its own", () => {
  const nested = 'describe("s", () => { test("in a suite", () => { throw new Error("not built (x)"); }); });\ntest("outer", async (t) => { await t.test("in a test", () => { throw new Error("not built (x)"); }); });\n';
  assert.deepEqual(readTap(tapOf("nested", nested)), { failures: [thrown("in a suite"), thrown("in a test")], crashed: false });
  const wrong = 'describe("s", () => { test("in a suite", () => { assert.equal(1, 2); }); });\n';
  assert.equal(owedInTap("x")(tapOf("nested-wrong", OWED + wrong)), false);
});

test("node's own output: a file that does not run to its end is a crash, and red", () => {
  const crashes: Readonly<Record<string, string>> = {
    "a missing import": `import "./not-here.mjs";\n${OWED}`,
    "a throw outside a test": `${OWED}throw new Error("not built (x)");\n`,
    "an exit inside a test": `${OWED}test("c", () => { process.exit(3); });\n`,
    "no test at all": "",
  };
  for (const [what, body] of Object.entries(crashes)) {
    const tap = tapOf(`crash-${what.replaceAll(" ", "-")}`, body);
    assert.equal(readTap(tap).crashed, true, `${what}: ${tap}`);
    assert.equal(owedInTap("x")(tap), false, what);
  }
  assert.equal(readTap("").crashed, true, "no output");
  assert.equal(readTap(tapOf("owed-cut", OWED).split("\n# tests ")[0] ?? "").crashed, true, "output cut before its summary");
});

// The real thing. One row per open build whose acceptance tests the root test list holds with `owedInTap`: the file
// of its tests, the module that holds its skeleton, and the wrong builds. A wrong build swaps bodies of that module
// for bodies that answer, and answer wrongly, and names one test that must then fail on an assertion.
type Swap = { readonly find: string; readonly put: string };
type Wrong = { readonly what: string; readonly swaps: readonly Swap[]; readonly fails: string };
type Build = { readonly build: string; readonly tests: string; readonly module: string; readonly wrong: readonly Wrong[] };
const body = (signature: string, put: string): Swap => ({ find: `${signature} {\n  throw notBuilt();`, put: `${signature} {\n  ${put}` });
const BUILDS: readonly Build[] = [
  {
    build: "section-filter",
    tests: "packages/naive/src/engine/document-selection-test.ts",
    module: "packages/naive/src/engine/document-selection.ts",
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

// The hook: when the run loads the build's module, the bodies are swapped in its source before node reads it.
const hooks = join(dir, "hooks.mjs");
writeFileSync(hooks, [
  "export async function load(url, context, nextLoad) {",
  "  const got = await nextLoad(url, context);",
  "  if (url !== process.env.OWED_WRONG_MODULE) return got;",
  "  let source = String(got.source);",
  "  for (const { find, put } of JSON.parse(process.env.OWED_WRONG_SWAPS)) {",
  "    if (!source.includes(find)) throw new Error('the body to swap is not in ' + url + ': ' + find);",
  "    source = source.replace(find, put);",
  "  }",
  "  return { ...got, source };",
  "}",
  "",
].join("\n"));
const register = join(dir, "register.mjs");
writeFileSync(register, `import { register } from "node:module";\nregister(${JSON.stringify(pathToFileURL(hooks).href)});\n`);

const real = (b: Build, wrong: Wrong | null): string => spawnSync("node", ["--test", "--test-reporter=tap", b.tests], {
  cwd: root, encoding: "utf8", maxBuffer: 1 << 26,
  env: wrong
    ? { ...outside, NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --import ${pathToFileURL(register).href}`.trim(), OWED_WRONG_MODULE: pathToFileURL(join(root, b.module)).href, OWED_WRONG_SWAPS: JSON.stringify(wrong.swaps) }
    : outside,
}).stdout;

for (const b of BUILDS) {
  test(`${b.build}: its acceptance tests hold as they stand, every one failing by the thrown not-built error or passing`, () => {
    const tap = real(b, null);
    const run = readTap(tap);
    assert.equal(run.crashed, false, tap);
    assert.deepEqual(run.failures.filter((f) => f.message !== notBuilt(b.build)), [], "a failure that is not the not-built error");
    assert.equal(owedInTap(b.build)(tap), true);
  });

  for (const w of b.wrong) {
    test(`${b.build}: a wrong build is red (${w.what})`, () => {
      const tap = real(b, w);
      const run = readTap(tap);
      assert.equal(run.crashed, false, `the wrong body must fail tests, not stop the file: ${tap}`);
      const wrong = run.failures.filter((f) => f.message !== notBuilt(b.build));
      assert.equal(wrong.every((f) => f.message.startsWith("AssertionError: ")), true, `the wrong body fails assertions: ${JSON.stringify(wrong)}`);
      assert.equal(wrong.some((f) => f.name === w.fails), true, `"${w.fails}" did not fail on an assertion: ${JSON.stringify(run.failures)}`);
      assert.equal(owedInTap(b.build)(tap), false, "the step is red");
    });
  }
}
