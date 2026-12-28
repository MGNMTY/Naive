// Main's run of the suite skips only what the merge queue already ran: every commit the push brings has a successful
// run of test.yml in the queue, on that very commit (EE-759). Anything else, an answer GitHub did not give included, runs the whole suite.
// Frozen by docs/master/daedalus/builds/main-tests-once.json.
//   node packages/daedalus/scripts/ship/queue-passed-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const script = join(root, "packages/daedalus/scripts/ship/queue-passed.sh");
const dir = mkdtempSync(join(tmpdir(), "queue-passed-"));
after(() => rmSync(dir, { recursive: true, force: true }));

const git = (...args: string[]): string => {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: dir, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};
git("init", "-q", "-b", "main");
const commit = (name: string): string => {
  git("commit", "-q", "--allow-empty", "-m", name);
  return git("rev-parse", "HEAD");
};
const [start, first, second] = [commit("start"), commit("first"), commit("second")];

// Stands in for GitHub: `gh api <path>` prints the answer kept for the commit the path names, or fails when none is kept.
mkdirSync(join(dir, "bin"));
mkdirSync(join(dir, "answers"));
writeFileSync(join(dir, "bin/gh"), `#!/usr/bin/env bash
sha=$(printf '%s' "$2" | sed -n 's/.*head_sha=\\([0-9a-f]*\\).*/\\1/p')
cat "${dir}/answers/$sha" 2>/dev/null || { echo "HTTP 502" >&2; exit 1; }
`);
chmodSync(join(dir, "bin/gh"), 0o755);

type Run = { event: string; status: string; conclusion: string | null; head_sha: string };
const ran = (sha: string, over: Partial<Run> = {}): Run => ({ event: "merge_group", status: "completed", conclusion: "success", head_sha: sha, ...over });
const ask = (answers: Record<string, Run[] | string>, before: string, sha: string): string => {
  rmSync(join(dir, "answers"), { recursive: true, force: true });
  mkdirSync(join(dir, "answers"));
  for (const [of, runs] of Object.entries(answers)) writeFileSync(join(dir, "answers", of), typeof runs === "string" ? runs : JSON.stringify({ workflow_runs: runs }));
  const r = spawnSync("bash", [script, "owner/repo", before, sha], { cwd: dir, encoding: "utf8", env: { ...process.env, PATH: `${join(dir, "bin")}:${process.env.PATH}` } });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};

test("a push whose every commit passed in the queue is not tested again", () => {
  assert.equal(ask({ [first]: [ran(first)], [second]: [ran(second)] }, start, second), "true");
});

test("one commit in the push that the queue did not pass runs the suite", () => {
  assert.equal(ask({ [first]: [], [second]: [ran(second)] }, start, second), "false");
});

for (const [what, over] of [
  ["failed", { conclusion: "failure" }],
  ["was cancelled", { conclusion: "cancelled" }],
  ["has not finished", { status: "in_progress", conclusion: null }],
  ["was a pull request's, which runs only the steps its change touches", { event: "pull_request" }],
  ["was on another commit", { head_sha: start }],
] as const) {
  test(`a run that ${what} does not count`, () => {
    assert.equal(ask({ [second]: [ran(second, over)] }, first, second), "false");
  });
}

test("no answer, or one that cannot be read, runs the suite", () => {
  assert.equal(ask({}, first, second), "false");
  assert.equal(ask({ [second]: "<html>" }, first, second), "false");
});

test("a push with no known start, or with no commit, runs the suite", () => {
  assert.equal(ask({ [second]: [ran(second)] }, "0".repeat(40), second), "false");
  assert.equal(ask({ [second]: [ran(second)] }, second, second), "false");
});

const workflow = readFileSync(join(root, ".github/workflows/test.yml"), "utf8");
const job = (name: string): string => new RegExp(`\\n  ${name}:\\n((?:(?:    .*| *)\\n)+)`).exec(workflow)?.[1] ?? "";

test("the workflow asks only on a push, and only that answer skips the shards", () => {
  assert.match(job("classify"), /if: github\.event_name == 'push'\n(?:.*\n){0,8}? +.*queue-passed\.sh/);
  assert.match(job("shard"), /needs\.classify\.outputs\.queue_passed != 'true'/);
  assert.match(job("test"), /needs\.classify\.outputs\.queue_passed \}\}" = "true"/);
});

test("the map of what each step reads still comes from a run of every step, on a timer no landing cancels", () => {
  assert.match(workflow, /\n {2}schedule:\n +- cron:/);
  assert.match(job("shard"), /github\.event_name == 'schedule'\) && format\('--trace-reads /);
  assert.match(job("step-reads"), /github\.event_name == 'schedule'/);
  assert.match(workflow, /group: .*github\.event_name == 'schedule' && /);
});
