// Step reads (EE-504): a read file and a listed folder select a step, a new folder below a listed one selects it, the
// fold keeps only tracked paths, and a traced run of the view sections test selects it for a new Daedalus view, the
// miss on pull request 1501 (step-reads.ts, read-trace.ts).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fold, readsOf, selects, type TraceLine } from "./step-reads.ts";

const root = new URL("../../../..", import.meta.url).pathname.replace(/\/$/, "");
const knownDirs = new Set(["docs", "docs/master", "docs/master/daedalus", "docs/master/daedalus/heal", "packages", "packages/x"]);
const known = (d: string) => knownDirs.has(d);
const reads = (files: string[], dirs: string[]) => ({ files: new Set(files), dirs: new Set(dirs) });

test("a read file selects its step, and so does a file in a folder the step listed", () => {
  const r = reads(["packages/x/a.ts"], ["docs/master/daedalus"]);
  assert.equal(selects("packages/x/a.ts", r, known), true);
  assert.equal(selects("packages/x/b.ts", r, known), false);
  assert.equal(selects("docs/master/daedalus/README.md", r, known), true);
  assert.equal(selects("docs/master/README.md", r, known), false);
});

test("a new folder below a listed folder selects the step; a known folder below it does not", () => {
  const r = reads([], ["docs/master/daedalus"]);
  assert.equal(selects("docs/master/daedalus/new-view/README.md", r, known), true);
  assert.equal(selects("docs/master/daedalus/new-view/models/x/X.tla", r, known), true);
  assert.equal(selects("docs/master/daedalus/heal/README.md", r, known), false);
});

test("fold keeps only tracked paths, keys by step and lists each path once", () => {
  const lines: TraceLine[] = [
    { step: "s", files: ["packages/x/a.ts", "scratch/x.json"], dirs: ["docs/master", "scratch"] },
    { step: "t", files: ["packages/x/a.ts"], dirs: [] },
  ];
  const map = fold(lines, new Set(["packages/x/a.ts"]), new Set(["", ...knownDirs]), "abc");
  assert.deepEqual(map.paths, ["docs/master", "packages/x/a.ts"]);
  const by = readsOf(map);
  assert.deepEqual([...(by.get("s")?.dirs ?? [])], ["docs/master"]);
  assert.deepEqual([...(by.get("t")?.files ?? [])], ["packages/x/a.ts"]);
  assert.equal(map.sha, "abc");
});

test("a traced run of the view sections test selects it for a new Daedalus view, the miss on pull request 1501", () => {
  const dir = mkdtempSync(join(tmpdir(), "step-reads-"));
  try {
    const trace = join(dir, "trace.jsonl");
    const step = "view sections check";
    const r = spawnSync("node", ["packages/daedalus/src/checks/check-view-sections-test.ts"], {
      cwd: root, encoding: "utf8",
      env: { ...process.env, NODE_OPTIONS: `--import ${join(root, "packages/daedalus/src/testing/read-trace.ts")}`, DAEDALUS_TRACE_FILE: trace, DAEDALUS_TRACE_STEP: step, DAEDALUS_TRACE_ROOT: root },
    });
    assert.equal(r.status, 0, r.stderr);
    const lines: TraceLine[] = readFileSync(trace, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const files = new Set(spawnSync("git", ["ls-files"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).stdout.split("\n").filter(Boolean));
    const dirs = new Set<string>([""]);
    for (const f of files) for (let d = f.slice(0, f.lastIndexOf("/")); d && !dirs.has(d); d = d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : "") dirs.add(d);
    const map = readsOf(fold(lines, files, dirs, "HEAD"));
    const traced = map.get(step);
    assert.ok(traced, "the trace recorded the step");
    assert.equal(selects("docs/master/daedalus/a-new-view/README.md", traced, (d) => dirs.has(d)), true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
