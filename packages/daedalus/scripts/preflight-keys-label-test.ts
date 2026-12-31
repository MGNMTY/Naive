// The label run-ci starts the tests of a change to documents alone, and the scan for keys is one of them, so the preflight
// leaves the scan to them (EE-729). The first cases write the event file GitHub gives a job; the last runs the real preflight.
//   node packages/daedalus/scripts/preflight-keys-label-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../effect-base/src/run.ts";
import { testsAskedFor } from "./preflight-keys.ts";

const dir = (t: { after(f: () => void): void }): string => { const d = mkdtempSync(join(tmpdir(), "preflight-keys-label-test-")); t.after(() => { rmSync(d, { recursive: true, force: true }); }); return d; };
const event = (sha: string, ...labels: string[]): string => JSON.stringify({ action: "synchronize", pull_request: { head: { sha }, labels: labels.map((name) => ({ name })) } });

test("run-ci on the pull request of this commit says its tests run, and nothing else does", async (t) => {
  const file = join(dir(t), "event.json"), asked = (text: string) => { writeFileSync(file, text); return runPromise(testsAskedFor("abc", file)); };
  assert.equal(await asked(event("abc", "open-build", "run-ci")), true);
  assert.equal(await asked(event("abc", "docs-only")), false);
  assert.equal(await asked(event("abc")), false);
  assert.equal(await asked(event("another", "run-ci")), false, "an event about another commit");
  assert.equal(await asked(JSON.stringify({ merge_group: { head_sha: "abc" } })), false, "the merge queue reads no label");
  assert.equal(await asked("{"), false, "a file that can't be read");
  assert.equal(await runPromise(testsAskedFor("abc", undefined)), false);
  assert.equal(await runPromise(testsAskedFor("abc", `${file}.gone`)), false);
});

test("the preflight looks for keys in documents, and leaves them to the tests when the label starts those", (t) => {
  const root = dir(t), file = join(dir(t), "event.json");
  const git = (...args: string[]): string => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd: root, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  git("init", "-q"); git("commit", "-q", "--allow-empty", "-m", "first");
  writeFileSync(join(root, "README.md"), "a page\n"); git("add", "-A"); git("commit", "-qm", "a");
  const head = git("rev-parse", "HEAD");
  const says = (...labels: string[]): string => {
    writeFileSync(file, event(head, ...labels));
    const r = spawnSync("node", [fileURLToPath(new URL("preflight.ts", import.meta.url)), "--root", root, "--base", "HEAD~1", "--head", head], { encoding: "utf8", env: { ...process.env, GITHUB_EVENT_PATH: file } });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    return r.stdout;
  };
  assert.match(says(), /^pass {2}keys: /m);
  assert.doesNotMatch(says("run-ci"), /keys: /);
});
