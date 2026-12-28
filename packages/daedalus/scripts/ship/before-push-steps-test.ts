// Tests what before-push.ts asks of the scripts beside it: which steps it runs of those that read what changed, the flag of a
// build on hold, and the preflight's two gates that read a text and a commit GitHub does not hold yet, on their command line.
//   node packages/daedalus/scripts/ship/before-push-steps-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GATES, shortSteps, type Change } from "./before-push.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url));

test("of the steps that read what changed, those of 15 seconds or less run here, and the longer ones are counted", () => {
  const seconds = { named: 1, short: 15, long: 16, untouched: 1 };
  const all = (Object.keys(seconds) as (keyof typeof seconds)[]).map((name) => [name] as const);
  assert.deepEqual(shortSteps(all, new Set(["named", "short", "long"]), new Set(["named"]), ([name]) => seconds[name]), { run: ["short"], left: 1 });
});

test("an open build on hold is asked for its claim the way the workflow asks", () => {
  const claims = GATES.find((g) => g.name === "the open build's claim");
  const change: Change = { root, repo: "o/r", base: "origin/main", head: "HEAD", branch: "work", body: "b.md", pr: 7, docsOnly: false, openBuild: true, builds: [] };
  assert.equal(claims?.command(change)?.includes("--hold"), false);
  assert.equal(claims?.command({ ...change, hold: true })?.includes("--hold"), true);
});

const VIEW = "docs/master/D11-build-readiness/README.md";
/** A branch, not pushed, that takes a sentence out of a view while pull request 9 changes the same view. */
function preflightOn(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "before-push-steps-")), repo = join(dir, "repo"), body = join(dir, "body.md");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
  const commit = (path: string, text: string): string => {
    mkdirSync(dirname(join(repo, path)), { recursive: true }); writeFileSync(join(repo, path), text);
    git("add", "-A"); git("commit", "-q", "-m", path); return git("rev-parse", "HEAD");
  };
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(dir, "origin.git")]);
  mkdirSync(repo); git("init", "-q", "-b", "main"); git("config", "user.name", "t"); git("config", "user.email", "t@example.invalid"); git("remote", "add", "origin", join(dir, "origin.git"));
  commit("packages/daedalus/scripts/catch-up-excused.json", readFileSync(join(root, "packages/daedalus/scripts/catch-up-excused.json"), "utf8"));
  commit(VIEW, "# A view\n\nThe first sentence stays here.\n\nThe second sentence goes away.\n");
  git("push", "-q", "origin", "main"); git("fetch", "-q", "origin");
  git("checkout", "-q", "-b", "other"); const theirs = commit(VIEW, "# A view\n\nThe first sentence stays here.\n\nThe second sentence goes away.\n\nTheirs is new.\n"); git("push", "-q", "origin", "other");
  git("checkout", "-q", "-b", "work", "origin/main"); commit(VIEW, "# A view\n\nThe first sentence stays here.\n");
  const pull = { number: 9, sha: theirs, base: "main", author: "o", opened: "2026-12-28T00:00:00Z", body: "" };
  writeFileSync(join(dir, "gh"), `#!/bin/sh\ncat <<'E'\n${JSON.stringify(pull)}\nE\n`); chmodSync(join(dir, "gh"), 0o755);
  return (gate: string, text: string) => {
    writeFileSync(body, text);
    const r = spawnSync(process.execPath, [join(root, "packages/daedalus/scripts/preflight.ts"), gate, "new", "--body", body, "--head", "HEAD", "--base", "origin/main", "--repo", "o/r", "--root", repo], { encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH}` } });
    return { status: r.status, said: `${r.stdout}${r.stderr}` };
  };
}
test("the overlaps are asked for on the command line before there is a pull request, and an answer in the text settles them", (t) => {
  const preflight = preflightOn(t), open = preflight("--catch-up", "The work.\n");
  assert.equal(open.status, 1, open.said); assert.match(open.said, /#9 overlaps/);
  const settled = preflight("--catch-up", "## Caught up\n\n- #9 independent: it adds another sentence.\n");
  assert.equal(settled.status, 0, settled.said);
});
test("a sentence taken out of a view is asked for on the command line before there is a pull request", (t) => {
  const preflight = preflightOn(t), open = preflight("--lost-sentences", "The work.\n");
  assert.equal(open.status, 1, open.said); assert.match(open.said, /second sentence/);
  const settled = preflight("--lost-sentences", '## Lost sentences\n\n- "The second sentence goes away." corrected: it was wrong.\n');
  assert.equal(settled.status, 0, settled.said);
});
