// Verifies isolated worktree node_modules symlinking and cleanup in runner.ts (EE-371, daedalus-ci-pin).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { NodeFs } from "../../../kernel/src/ports/fs.ts";
import { NodeProcessLive } from "../../../kernel/src/ports/process.ts";
import type { Case, CheckEntry } from "./case.ts";
import {
  linkWorktreeNodeModules,
  resolveNodeModulesSource,
  runCase,
  unlinkWorktreeNodeModules,
  verifyNodeModulesLink,
} from "./runner.ts";

const Live = Layer.mergeAll(NodeFs, NodeProcessLive);
const run = <A, E>(eff: Effect.Effect<A, E, "naive/VentureFs" | "naive/NaiveProcess">) =>
  Effect.runPromise(eff.pipe(Effect.provide(Live)));

test("resolveNodeModulesSource walks up from nested checkout to find node_modules", async () => {
  const base = mkdtempSync(join(tmpdir(), "daedalus-nm-resolve-"));
  try {
    const nm = join(base, "node_modules");
    const nested = join(base, "a", "b");
    mkdirSync(nm, { recursive: true });
    mkdirSync(nested, { recursive: true });
    const found = await Effect.runPromise(resolveNodeModulesSource(nested));
    assert.equal(found, nm);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test("linkWorktreeNodeModules creates a verified symlink and unlinkWorktreeNodeModules removes only the link", async () => {
  const base = mkdtempSync(join(tmpdir(), "daedalus-nm-link-"));
  try {
    const source = join(base, "source", "node_modules");
    const marker = join(source, "marker.txt");
    const worktree = join(base, "worktree");
    mkdirSync(source, { recursive: true });
    mkdirSync(worktree, { recursive: true });
    writeFileSync(marker, "keep-me");

    const created = await Effect.runPromise(linkWorktreeNodeModules(worktree, source));
    assert.equal(created, true);
    await Effect.runPromise(verifyNodeModulesLink(worktree));
    assert.equal(existsSync(join(worktree, "node_modules", "marker.txt")), true);

    // Calling link again on an already-linked worktree is a no-op returning false.
    const second = await Effect.runPromise(linkWorktreeNodeModules(worktree, source));
    assert.equal(second, false);

    // Unlink removes the symlink without touching the real source directory.
    await Effect.runPromise(unlinkWorktreeNodeModules(worktree));
    assert.equal(existsSync(join(worktree, "node_modules")), false);
    assert.equal(existsSync(marker), true);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test("verifyNodeModulesLink and linkWorktreeNodeModules fail closed on a broken or dangling symlink", async () => {
  const base = mkdtempSync(join(tmpdir(), "daedalus-nm-broken-"));
  try {
    const worktree = join(base, "worktree");
    const missingSource = join(base, "does-not-exist", "node_modules");
    mkdirSync(worktree, { recursive: true });
    symlinkSync(missingSource, join(worktree, "node_modules"), "dir");

    await assert.rejects(
      () => Effect.runPromise(verifyNodeModulesLink(worktree)),
      /missing or broken/,
    );
    await assert.rejects(
      () => Effect.runPromise(linkWorktreeNodeModules(worktree, missingSource)),
      /does not exist/,
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test("runCase symlinks node_modules into an isolated worktree so imports resolve even when git common dir has no parent node_modules", async () => {
  const base = mkdtempSync(join(tmpdir(), "daedalus-runcase-wt-"));
  try {
    const gitCommon = join(base, "bare.git");
    const checkout = join(base, "checkout");
    mkdirSync(checkout, { recursive: true });
    execFileSync("git", ["init", "--bare", gitCommon], { stdio: "ignore" });
    execFileSync("git", ["init", "--separate-git-dir", gitCommon, checkout], { stdio: "ignore" });
    execFileSync("git", ["-C", checkout, "config", "user.name", "test"], { stdio: "ignore" });
    execFileSync("git", ["-C", checkout, "config", "user.email", "test@example.com"], { stdio: "ignore" });

    // Create a fake package inside checkout/node_modules (NOT beside bare.git!).
    const fakePkg = join(checkout, "node_modules", "daedalus-test-pkg");
    mkdirSync(fakePkg, { recursive: true });
    writeFileSync(join(fakePkg, "package.json"), JSON.stringify({ name: "daedalus-test-pkg", type: "module", exports: "./index.js" }));
    writeFileSync(join(fakePkg, "index.js"), "export const VALUE = 'isolated-ok';\n");
    writeFileSync(join(checkout, ".gitignore"), "node_modules/\n");
    writeFileSync(
      join(checkout, "check.mjs"),
      "import { VALUE } from 'daedalus-test-pkg';\nif (VALUE !== 'isolated-ok') process.exit(1);\nconsole.log(VALUE);\n",
    );
    execFileSync("git", ["-C", checkout, "add", ".gitignore", "check.mjs"], { stdio: "ignore" });
    execFileSync("git", ["-C", checkout, "commit", "-m", "init"], { stdio: "ignore" });

    const entry: CheckEntry = {
      id: "nm-check",
      file: "check.mjs",
      about: "isolated node_modules test",
      run: { _tag: "command", argv: ["node", "check.mjs"] },
    };
    const c: Case = {
      id: "nm-isolated",
      check: "nm-check",
      about: "isolated worktree node_modules resolution",
      source: { _tag: "seed" },
      expect: "pass",
      edits: [{ write: "touched.txt", text: "hi\n" }],
    };

    const result = await run(runCase(checkout, entry, c));
    assert.equal(result.outcome, "ok", `expected ok, got ${result.outcome}: ${result.observed.text}`);
    assert.equal(result.observed.verdict, "pass");
    assert.match(result.observed.text, /isolated-ok/);
    // Ensure the real node_modules in checkout is untouched and case worktree was cleaned up.
    assert.equal(existsSync(join(fakePkg, "index.js")), true);
    assert.equal(existsSync(join(gitCommon, "daedalus", "nm-isolated")), false);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
