// Proves check-write-scope.ts fails on a write outside the venture, in a copy of the repository where
// Naive's provenance code also writes beside the repository root.
//
//   node packages/naive/src/platform/check-write-scope-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = fileURLToPath(new URL("../../../..", import.meta.url));
const TEST = "packages/naive/src/interfaces/tests/agent-files-test.ts";
const PROVENANCE = "packages/naive/src/core/timeline-port.ts";
const LINE = "yield* fs.append(path, `${written}\\n`);";

function copy(): string {
  const dir = mkdtempSync(join(tmpdir(), "write-scope-test-"));
  for (const d of ["packages", "company", "package.json", "tsconfig.json"]) cpSync(join(repo, d), join(dir, d), { recursive: true });
  symlinkSync(join(repo, "node_modules"), join(dir, "node_modules"));
  return dir;
}

function check(root: string, ...files: string[]): { status: number, out: string } {
  return checkWith(process.env, root, ...files);
}

function checkWith(env: NodeJS.ProcessEnv, root: string, ...files: string[]): { status: number, out: string } {
  const r = spawnSync("node", [join(root, "packages/naive/src/platform/check-write-scope.ts"), "--root", root, ...files], { encoding: "utf8", env });
  return { status: r.status ?? -1, out: r.stdout + r.stderr };
}

// The variables test.ts --trace-reads starts a step with, as CI does on a push to main. The trace file sits in the
// copy of the repository, which is never scratch space, so only a named exception can let its write through.
function traced(root: string, file: string): NodeJS.ProcessEnv {
  const preload = pathToFileURL(join(repo, "packages/daedalus/src/testing/read-trace.ts")).href;
  return { ...process.env, NODE_OPTIONS: `--import ${preload}`, DAEDALUS_TRACE_FILE: file, DAEDALUS_TRACE_STEP: "write scope", DAEDALUS_TRACE_ROOT: root };
}

const dirs: string[] = [];
let passed = 0;
const test = (name: string, fn: () => void): void => {
  fn();
  passed++;
  console.log(`ok ${name}`);
};

try {
  const clean = copy();
  dirs.push(clean);
  test("a clean copy passes: the test writes only inside its venture under the temp dir", () => {
    const r = check(clean, TEST);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /wrote only inside the venture/);
  });

  const broken = copy();
  dirs.push(broken);
  const source = readFileSync(join(broken, PROVENANCE), "utf8");
  assert.ok(source.includes(LINE), `${PROVENANCE} no longer holds the line this test breaks`);
  writeFileSync(join(broken, PROVENANCE), source.replace(LINE, `${LINE}\n    yield* fs.append(new URL("../../../../stray-provenance.jsonl", import.meta.url).pathname, "x\\n");`));
  test("a copy whose provenance code also writes beside the repository fails, and names the path", () => {
    const r = check(broken, TEST);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /pass {2}packages\/naive\/src\/interfaces\/tests\/agent-files-test\.ts/);
    assert.match(r.out, /write outside the venture: appendFileSync stray-provenance\.jsonl/);
  });

  test("a write from a child process through node:fs/promises is caught", () => {
    writeFileSync(join(clean, "child-writes.mjs"), [
      'import { spawnSync } from "node:child_process";',
      `spawnSync("node", ["--input-type=module", "-e", 'import { writeFile } from "node:fs/promises"; await writeFile(${JSON.stringify(join(clean, "stray.txt"))}, "x");'], { stdio: "inherit" });`,
    ].join("\n"));
    const r = check(clean, "child-writes.mjs");
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /write outside the venture: writeFile stray\.txt/);
  });

  test("the read trace's own file is let through, and nothing beside it or below its name is (EE-504)", () => {
    const file = join(clean, "step-reads.jsonl");
    writeFileSync(join(clean, "quiet.mjs"), "");
    const quiet = checkWith(traced(clean, file), clean, "quiet.mjs");
    assert.ok(existsSync(file), "the traced run wrote no trace, so this case proves nothing");
    assert.equal(quiet.status, 0, quiet.out);
    for (const stray of ["step-reads.jsonl.bak", "stray-beside.txt"]) {
      writeFileSync(join(clean, "beside.mjs"), `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(join(clean, stray))}, "x");\n`);
      const r = checkWith(traced(clean, file), clean, "beside.mjs");
      assert.equal(r.status, 1, r.out);
      assert.ok(r.out.includes(`write outside the venture: writeFileSync ${stray}`), r.out);
      assert.ok(!r.out.includes("writeFileSync step-reads.jsonl "), r.out);
    }
  });

  test("with no trace running, a write to that same file is refused", () => {
    const { DAEDALUS_TRACE_FILE: _file, NODE_OPTIONS: _options, ...env } = process.env;
    writeFileSync(join(clean, "untraced.mjs"), `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(join(clean, "step-reads.jsonl"))}, "x");\n`);
    const r = checkWith(env, clean, "untraced.mjs");
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /write outside the venture: writeFileSync step-reads\.jsonl/);
  });

  test("a trace file that is a folder's name opens nothing below it", () => {
    const folder = join(clean, "company");
    writeFileSync(join(clean, "below.mjs"), `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(join(folder, "stray-below.txt"))}, "x");\n`);
    const { NODE_OPTIONS: _options, ...env } = process.env;
    const r = checkWith({ ...env, DAEDALUS_TRACE_FILE: folder }, clean, "below.mjs");
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /write outside the venture: writeFileSync company\/stray-below\.txt/);
  });

  test("a failing test fails the check", () => {
    writeFileSync(join(clean, "fails.mjs"), "process.exit(3);\n");
    const r = check(clean, "fails.mjs");
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /FAIL {2}fails\.mjs/);
  });
} finally {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
}
console.log(`\n${passed} passed`);
