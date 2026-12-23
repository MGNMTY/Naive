// WSV-5 real temporary git repository smoke case for Daedalus Build #1 (EE-477, EE-478, EE-511).
// Exercises RealGitRepoPort, DaedalusKitLive, NodeFs, NodeProcessLive, detached git worktree lifecycle,
// canonical daedalusVersion resolution, legacy company/daedalus.json fallback, and the real CLI subprocess.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import { NodeFs } from "../../../kernel/src/ports/fs.ts";
import { NodeProcessLive } from "../../../kernel/src/ports/process.ts";
import { RealGitRepoPort } from "./driven.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";

const cliPath = fileURLToPath(new URL("./cli.ts", import.meta.url));

const LiveLayer = Layer.provideMerge(
  DaedalusKitLive,
  Layer.mergeAll(NodeFs, NodeProcessLive, Layer.provide(RealGitRepoPort, Layer.merge(NodeFs, NodeProcessLive))),
);

function git(cwd: string, args: readonly string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function initTempGitRepo(): string {
  const dir = mkdtempSync(join(tmpdir(), "daedalus-wsv5-"));
  git(dir, ["init", "-b", "main"]);
  git(dir, ["config", "user.name", "Daedalus WSV5"]);
  git(dir, ["config", "user.email", "wsv5@example.invalid"]);
  return dir;
}

test("WSV-5 smoke: real temporary git repo, detached worktree at earlier commit, pin resolution, cleanup, and CLI", async () => {
  const repoDir = initTempGitRepo();
  try {
    // Commit A: daedalusVersion 0.2.0
    writeFileSync(
      join(repoDir, "daedalus.manifest.json"),
      JSON.stringify({
        owner: "MGNMTY",
        repo: "SmokeRepo",
        daedalusVersion: "0.2.0",
        canonicalUrl: "https://github.com/MGNMTY/SmokeRepo",
        visibility: "private",
        packages: [{ name: "smoke-repo", path: "." }],
        allowedTopLevelFolders: [],
      }, null, 2) + "\n",
    );
    writeFileSync(
      join(repoDir, "package.json"),
      JSON.stringify({
        name: "smoke-repo",
        version: "1.0.0",
        repository: { type: "git", url: "git+https://github.com/MGNMTY/SmokeRepo.git" },
      }, null, 2) + "\n",
    );
    writeFileSync(join(repoDir, "README.md"), "# SmokeRepo\n");
    git(repoDir, ["add", "."]);
    git(repoDir, ["commit", "-m", "commit A: pin 0.2.0"]);
    const commitA = git(repoDir, ["rev-parse", "HEAD"]);

    // Commit B: upgrade daedalusVersion to 0.3.0 and add notes.txt
    writeFileSync(
      join(repoDir, "daedalus.manifest.json"),
      JSON.stringify({
        owner: "MGNMTY",
        repo: "SmokeRepo",
        daedalusVersion: "0.3.0",
        canonicalUrl: "https://github.com/MGNMTY/SmokeRepo",
        visibility: "private",
        packages: [{ name: "smoke-repo", path: "." }],
        allowedTopLevelFolders: [],
      }, null, 2) + "\n",
    );
    writeFileSync(join(repoDir, "notes.txt"), "second commit\n");
    git(repoDir, ["add", "."]);
    git(repoDir, ["commit", "-m", "commit B: pin 0.3.0"]);
    const commitB = git(repoDir, ["rev-parse", "HEAD"]);

    // 1. Inspect HEAD (commit B) through DaedalusKitLive + RealGitRepoPort
    const headReport = await Effect.runPromise(
      Effect.provide(
        Effect.gen(function* () {
          const kit = yield* DaedalusKit;
          return yield* kit.inspectWorktree(repoDir);
        }),
        LiveLayer,
      ),
    );
    assert.equal(headReport.head, commitB);
    assert.equal(headReport.trackedCount, 4);
    assert.deepEqual(headReport.pin, {
      source: "daedalus.manifest.json",
      version: "0.3.0",
      tag: "daedalus-v0.3.0",
    });
    assert.equal(headReport.manifestOk, true);
    assert.equal(headReport.findingsCount, 0);

    // 2. Inspect commit A in a real detached git worktree, then verify worktree cleanup
    const commitAReport = await Effect.runPromise(
      Effect.provide(
        Effect.gen(function* () {
          const kit = yield* DaedalusKit;
          return yield* kit.inspectWorktree(repoDir, commitA);
        }),
        LiveLayer,
      ),
    );
    assert.equal(commitAReport.head, commitA);
    assert.equal(commitAReport.trackedCount, 3);
    assert.deepEqual(commitAReport.pin, {
      source: "daedalus.manifest.json",
      version: "0.2.0",
      tag: "daedalus-v0.2.0",
    });
    assert.equal(commitAReport.manifestOk, true);

    // Verify no leaked temporary worktrees remain registered in git
    const worktreeList = git(repoDir, ["worktree", "list", "--porcelain"]);
    const worktreeEntries = worktreeList.split("\n").filter((l) => l.startsWith("worktree "));
    assert.equal(worktreeEntries.length, 1, `expected only main worktree after cleanup, got: ${worktreeList}`);

    // 3. Exercise the real CLI subprocess on the temporary git repo
    const cliInspectOut = execFileSync("node", [cliPath, "inspect", "--root", repoDir, "--json"], { encoding: "utf8" });
    const parsedInspect = JSON.parse(cliInspectOut) as { head: string; manifestOk: boolean; pin: { version: string; source: string } };
    assert.equal(parsedInspect.head, commitB);
    assert.equal(parsedInspect.manifestOk, true);
    assert.equal(parsedInspect.pin.version, "0.3.0");
    assert.equal(parsedInspect.pin.source, "daedalus.manifest.json");

    const cliCheckOut = execFileSync("node", [cliPath, "check", "config-manifest", "--root", repoDir, "--json"], { encoding: "utf8" });
    const parsedCheck = JSON.parse(cliCheckOut) as { ok: boolean; daedalusVersion: string };
    assert.equal(parsedCheck.ok, true);
    assert.equal(parsedCheck.daedalusVersion, "0.3.0");
  } finally {
    rmSync(repoDir, { recursive: true, force: true });
  }
});

test("WSV-5 smoke: real temporary git repo falls back to company/daedalus.json when manifest omits daedalusVersion (EE-478)", async () => {
  const repoDir = initTempGitRepo();
  try {
    mkdirSync(join(repoDir, "company"), { recursive: true });
    writeFileSync(
      join(repoDir, "daedalus.manifest.json"),
      JSON.stringify({
        owner: "MGNMTY",
        repo: "LegacyRepo",
        canonicalUrl: "https://github.com/MGNMTY/LegacyRepo",
        visibility: "private",
        packages: [{ name: "legacy-repo", path: "." }],
        allowedTopLevelFolders: ["company"],
      }, null, 2) + "\n",
    );
    writeFileSync(
      join(repoDir, "company/daedalus.json"),
      JSON.stringify({ about: "legacy alias", version: "0.2.0" }, null, 2) + "\n",
    );
    writeFileSync(
      join(repoDir, "package.json"),
      JSON.stringify({
        name: "legacy-repo",
        version: "1.0.0",
        repository: { type: "git", url: "git+https://github.com/MGNMTY/LegacyRepo.git" },
      }, null, 2) + "\n",
    );
    git(repoDir, ["add", "."]);
    git(repoDir, ["commit", "-m", "legacy pin repo"]);

    const report = await Effect.runPromise(
      Effect.provide(
        Effect.gen(function* () {
          const kit = yield* DaedalusKit;
          return yield* kit.inspectWorktree(repoDir);
        }),
        LiveLayer,
      ),
    );
    assert.equal(report.manifestOk, true);
    assert.deepEqual(report.pin, {
      source: "company/daedalus.json",
      version: "0.2.0",
      tag: "daedalus-v0.2.0",
    });
  } finally {
    rmSync(repoDir, { recursive: true, force: true });
  }
});
