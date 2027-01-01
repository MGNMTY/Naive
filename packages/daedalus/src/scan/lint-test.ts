// ESLint's findings as Daedalus's own (EE-730, EE-735). The ESLint and the formatter here are the real ones this
// repository installs, run on small repositories made for the test.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { readFindings } from "../../../effect-base/src/findings.ts";
import { runPromise } from "../../../effect-base/src/run.ts";
import { errorsIn, lintErrorsIn } from "./lint.ts";

const INSTALLED = fileURLToPath(new URL("../../../../node_modules", import.meta.url));
const COMMAND = fileURLToPath(new URL("./lint.ts", import.meta.url));
const top = mkdtempSync(join(tmpdir(), "lint-test-"));
after(() => rmSync(top, { recursive: true, force: true }));

const RULES = `export default [{ rules: { "no-debugger": "error", "no-unused-vars": "warn" } }];\n`;

/** A repository with ESLint, its rules and these files. */
function repo(files: Record<string, string>, rules = RULES): string {
  const root = mkdtempSync(join(top, "repo-"));
  for (const [path, text] of Object.entries({ "eslint.config.mjs": rules, ...files })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  symlinkSync(INSTALLED, join(root, "node_modules"));
  return root;
}
const stopped = (run: Promise<unknown>, says: RegExp) => assert.rejects(run, (e) => e instanceof CannotRun && says.test(e.message));

test("an error is a finding with its file, its line and its rule, and a warning is none", async () => {
  const found = await runPromise(lintErrorsIn(repo({ "a folder/b.js": "const unused = 1;\ndebugger;\n" })));
  assert.deepEqual(found, [{ message: "Unexpected 'debugger' statement. (no-debugger)", file: "a folder/b.js", line: 2 }]);
});

test("a file ESLint can't read is a finding, though the formatter puts it among the notices of the run", async () => {
  const found = await runPromise(lintErrorsIn(repo({ "a.js": "const a = ;\n" })));
  assert.deepEqual(found.map(({ file, line }) => [file, line]), [["a.js", 1]]);
  assert.match(found[0]!.message, /^Parsing error: /);
});

test("a line the code excuses in place is no finding", async () => {
  assert.deepEqual(await runPromise(lintErrorsIn(repo({ "a.js": "// eslint-disable-next-line no-debugger -- shown to a class\ndebugger;\n" }))), []);
});

test("an ESLint that can't run is never a clean answer", async () => {
  await stopped(runPromise(lintErrorsIn(repo({ "a.js": "1;\n" }, "export default [{ rules: { 'no-such-rule': 'error' } }];\n"))), /^eslint ended with 2: .*no-such-rule/s);
  await stopped(runPromise(lintErrorsIn(repo({ "a.js": "1;\n" }, "throw new Error('no rules today');\n"))), /^eslint ended with 2: .*no rules today/s);
});

test("a log of another shape is no log, and an error without a place keeps its words", () => {
  assert.equal(errorsIn("/r", "{}"), undefined);
  assert.equal(errorsIn("/r", "not json"), undefined);
  const log = { version: "2.1.0", runs: [{ results: [{ level: "error", message: { text: "two\n  lines" } }] }] };
  assert.deepEqual(errorsIn("/r", JSON.stringify(log)), [{ message: "two lines" }]);
});

test("the command ends with its verdict, in words and as data", () => {
  const run = (root: string, ...more: string[]) => spawnSync(process.execPath, [COMMAND, "--root", root, ...more], { encoding: "utf8" });
  const clean = run(repo({ "a.js": "1;\n" })), broken = repo({ "a.js": "debugger;\n" });
  assert.deepEqual([clean.status, clean.stdout], [0, "pass  ESLint finds no error by the rules this repository sets\n"]);
  const words = run(broken), data = run(broken, "--findings");
  assert.deepEqual([words.status, words.stdout], [1, "FAIL  a.js:1: Unexpected 'debugger' statement. (no-debugger)\n"]);
  assert.equal(data.status, 1);
  assert.deepEqual(readFindings(data.stdout)?.findings, [{ message: "Unexpected 'debugger' statement. (no-debugger)", file: "a.js", line: 1 }]);
});

test("the command reads a folder named from where it stands like the same folder named in full", () => {
  const broken = repo({ "b/a.js": "debugger;\n" });
  const run = (root: string, cwd: string) => spawnSync(process.execPath, [COMMAND, "--root", root], { encoding: "utf8", cwd });
  const line = "FAIL  b/a.js:1: Unexpected 'debugger' statement. (no-debugger)\n";
  assert.deepEqual([run(basename(broken), dirname(broken)).stdout, run(".", broken).stdout], [line, line]);
});
