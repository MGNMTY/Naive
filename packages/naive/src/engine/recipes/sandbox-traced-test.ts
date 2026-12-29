// Tests that sandbox-linked-packages-test.ts passes under the read trace, as it runs on main after a merge. The trace is a
// preload named in NODE_OPTIONS, which every process a test starts inherits. A sandbox's child may not read it, so a
// test that starts one with its own environment fails there and nowhere before the merge.
//
//   node packages/naive/src/engine/recipes/sandbox-traced-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const HERE = "packages/naive/src/engine/recipes", TRACE = "packages/daedalus/src/testing/read-trace.ts";
let failed = 0;
const expect = (name: string, ok: boolean, detail = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 900)}`}`); if (!ok) failed++; };

const dir = mkdtempSync(join(tmpdir(), "sandbox-traced-"));
try {
  const test = "sandbox-linked-packages-test.ts", trace = join(dir, "trace.jsonl");
  const r = spawnSync(process.execPath, [join(HERE, test)], { cwd: ROOT, encoding: "utf8", env: { ...process.env, NODE_OPTIONS: `--import ${join(ROOT, TRACE)}`, DAEDALUS_TRACE_FILE: trace, DAEDALUS_TRACE_STEP: test, DAEDALUS_TRACE_ROOT: ROOT } });
  expect(`${test} runs under the trace`, existsSync(trace) && readFileSync(trace, "utf8").includes(`${HERE}/`), r.stderr);
  expect(`${test} passes under the trace`, r.status === 0, r.stdout.split("\n").filter((l) => l.startsWith("FAIL")).join("\n") || r.stderr);
}
finally { rmSync(dir, { recursive: true, force: true }); }
if (failed) { console.error(`${failed} failed`); process.exit(1); }
