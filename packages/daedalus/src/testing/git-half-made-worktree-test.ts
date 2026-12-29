// What git itself does to a half-made worktree when a commit starts its housekeeping, on the git of this machine. It is
// the reason the runner turns that housekeeping off (runner.ts), and it goes red when git changes its mind.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

/** Commits in a new repository beside a worktree whose folder is made and not yet locked, and says whether that folder is still there. */
const keptAfterCommit = (...config: string[]): boolean => {
  const root = mkdtempSync(join(tmpdir(), "daedalus-half-made-"));
  const half = join(root, ".git/worktrees/half");
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@invalid", ...args], { cwd: root, stdio: "pipe" });
  try {
    git("init", "-q");
    mkdirSync(half, { recursive: true });
    // In the foreground, so the housekeeping is over when the commit returns.
    git("-c", "maintenance.autoDetach=false", ...config, "commit", "-q", "--allow-empty", "-m", "a commit");
    return existsSync(half);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

const said = execFileSync("git", ["version"], { encoding: "utf8" });
const [major = 0, minor = 0] = (/(\d+)\.(\d+)/.exec(said) ?? []).slice(1).map(Number);
const removes = major > 2 || (major === 2 && minor >= 54);

test(`${said.trim()} ${removes ? "removes" : "keeps"} a half-made worktree when a commit starts its housekeeping`, () => {
  assert.equal(keptAfterCommit(), !removes);
});

test("on GitHub's machines git is 2.54 or later, so there the test above has seen the worktree removed", () => {
  assert.ok(removes || process.env["GITHUB_ACTIONS"] !== "true", said);
});

test("a commit with maintenance.auto=false keeps it on every git", () => {
  assert.equal(keptAfterCommit("-c", "maintenance.auto=false"), true);
});
