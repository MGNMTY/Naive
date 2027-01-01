// The Lean proofs before a push: built only when a file Lean's build reads changed, on the files of the checkout, and
// never passed over when lake is missing. `lake` here is a script that keeps what it was asked and what it was given.
//
//   node packages/daedalus/scripts/lean-proofs-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { test, type TestContext } from "node:test";
import { GATES } from "./ship/before-push.ts";
import { BUILD } from "./lean-proofs.ts";

const root = new URL("../../..", import.meta.url).pathname;
const SCRIPT = "packages/daedalus/scripts/lean-proofs.ts", LEAN = "packages/naive/lean";
const WORKFLOW = readFileSync(join(root, ".github/workflows/lean.yml"), "utf8");
// Only git and node, so a lake that is installed on this machine is not found.
const TOOLS = [...new Set(["git", "node"].map((tool) => dirname(spawnSync("which", [tool], { encoding: "utf8" }).stdout.trim())))];

/** A repository with one proof on main, a branch, and a stand-in for lake that fails at `failsAt`. */
const desk = (t: TestContext, failsAt = "never") => {
  const dir = mkdtempSync(join(tmpdir(), "lean-proofs-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, "repo"), elan = join(dir, "elan");
  const git = (...args: string[]): string => {
    const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  const commit = (files: Readonly<Record<string, string | null>>): void => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      if (text === null) rmSync(join(repo, path)); else writeFileSync(join(repo, path), text);
    }
    git("add", "-A"); git("commit", "-q", "-m", "a change");
  };
  mkdirSync(repo); git("init", "-q", "-b", "main");
  commit({ ".github/workflows/lean.yml": WORKFLOW, [`${LEAN}/Naive.lean`]: "first\n", [`${LEAN}/Naive/Old.lean`]: "old\n", "other.txt": "1\n" });
  git("checkout", "-q", "-b", "work");
  const calls = join(dir, "calls");
  const install = (): void => {
    mkdirSync(join(elan, "bin"), { recursive: true });
    writeFileSync(join(elan, "bin/lake"), `#!/bin/sh\nPATH=/usr/bin:/bin\necho "$*: $(cat Naive.lean) $(ls Naive) $(cat .lake/kept 2>/dev/null)" >> '${calls}'\nmkdir -p .lake; echo built > .lake/kept\nif [ "$*" = "${failsAt}" ]; then echo "error: Naive.lean:1:1: decide failed"; exit 1; fi\n`);
    chmodSync(join(elan, "bin/lake"), 0o755);
  };
  const go = () => {
    const r = spawnSync(process.execPath, [join(root, SCRIPT), "--root", repo, "--base", "main"], { encoding: "utf8", env: { PATH: TOOLS.join(delimiter), HOME: dir, ELAN_HOME: elan } });
    return { status: r.status, said: `${r.stdout}${r.stderr}`, calls: existsSync(calls) ? readFileSync(calls, "utf8").trim().split("\n") : [] };
  };
  return { repo, git, commit, install, go };
};

test("a change that touches no proof passes without lake", (t) => {
  const d = desk(t); d.commit({ "other.txt": "2\n" });
  const r = d.go();
  assert.equal(r.status, 0, r.said); assert.match(r.said, /no file that Lean's build reads has changed/);
});
test("a changed proof without lake fails and prints the workflow's line that installs it", (t) => {
  const d = desk(t); d.commit({ [`${LEAN}/Naive.lean`]: "second\n" });
  const r = d.go(), line = WORKFLOW.split("\n").find((l) => l.includes("elan-init.sh"))?.trim() ?? "no such line";
  assert.equal(r.status, 1, r.said); assert.ok(r.said.includes(line), r.said);
});
test("a proof that only moved out of the folder counts as a change", (t) => {
  const d = desk(t); d.git("mv", `${LEAN}/Naive/Old.lean`, "Old.lean"); d.commit({});
  const r = d.go();
  assert.equal(r.status, 1, r.said); assert.match(r.said, /lake is not installed/);
});
test("the proofs build as the checkout has them, and a second run keeps what Lean built and drops a file that is gone", (t) => {
  const d = desk(t); d.install(); d.commit({ [`${LEAN}/Naive.lean`]: "second\n" });
  const first = d.go();
  assert.equal(first.status, 0, first.said);
  assert.deepEqual(first.calls, ["update: second Old.lean ", "exe cache get: second Old.lean built", "build: second Old.lean built"]);
  d.commit({ [`${LEAN}/Naive/Old.lean`]: null, [`${LEAN}/Naive/New.lean`]: "new\n" });
  assert.equal(d.go().calls[3], "update: second New.lean built");
  assert.equal(d.git("status", "--porcelain", "--ignored"), "", "the checkout stays as it was");
});
test("a proof that does not build fails with what Lean said", (t) => {
  const d = desk(t, "build"); d.install(); d.commit({ [`${LEAN}/Naive.lean`]: "broken\n" });
  const r = d.go();
  assert.equal(r.status, 1, r.said); assert.match(r.said, /lake build failed/); assert.match(r.said, /decide failed/);
});
test("it runs what the workflow runs, and the push command runs it", () => {
  assert.deepEqual(BUILD.map((args) => `lake ${args.join(" ")}`), [...WORKFLOW.matchAll(/^ +(lake .+)$/gm)].map((m) => m[1]));
  const change = { root, repo: "o/r", base: "origin/main", head: "HEAD", branch: "work", body: "body.md", pr: null, docsOnly: false, openBuild: false, builds: [], since: null };
  for (const c of [change, { ...change, docsOnly: true }, { ...change, since: ["a.ts"] }]) assert.ok(GATES.some((g) => g.command(c)?.includes(SCRIPT)));
});
