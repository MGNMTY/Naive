// Unit, idempotency, malformed-input, and CLI subprocess tests for Daedalus release migrations (EE-371).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect } from "effect";
import { NodeFs } from "../../../kernel/src/ports/fs.ts";
import { compareSemver, MIGRATIONS, runMigrations, selectMigrations } from "./registry.ts";
import type { MigrationPlan } from "./schema.ts";

const run = <A, E>(eff: Effect.Effect<A, E, "naive/VentureFs">) =>
  Effect.runPromise(eff.pipe(Effect.provide(NodeFs)));

const makeFixtureRepo = (): string => {
  const dir = mkdtempSync(join(tmpdir(), "daedalus-mig-test-"));
  mkdirSync(join(dir, "company"), { recursive: true });
  mkdirSync(join(dir, "docs", "master", "roadmap", "items"), { recursive: true });
  writeFileSync(
    join(dir, "daedalus.manifest.json"),
    JSON.stringify({ owner: "MGNMTY", repo: "Demo", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [], allowedTopLevelFolders: [] }, null, 2) + "\n",
  );
  writeFileSync(
    join(dir, "company", "daedalus.json"),
    JSON.stringify({ about: "legacy pin", version: "0.2.0" }, null, 2) + "\n",
  );
  writeFileSync(
    join(dir, "docs", "master", "roadmap", "items", "item-a.json"),
    JSON.stringify({ id: "item-a", product: "demo", phase: 1, title: "Item A" }, null, 2) + "\n",
  );
  writeFileSync(
    join(dir, "docs", "master", "roadmap", "items", "item-b.json"),
    JSON.stringify({ id: "item-b", product: "demo", phase: 1, title: "Item B", lifecycle_phase: "elaboration" }, null, 2) + "\n",
  );
  return dir;
};

test("compareSemver and selectMigrations order and filter upgrade hops", () => {
  assert.equal(compareSemver("0.1.0", "0.2.0"), -1);
  assert.equal(compareSemver("0.3.0", "0.3.0"), 0);
  assert.equal(compareSemver("0.3.0", "0.2.0"), 1);

  assert.equal(selectMigrations("0.1.0", "0.3.0", MIGRATIONS).map((m) => m.id).join(","), "0.2.0-to-0.3.0");
  assert.equal(selectMigrations("0.2.0", "0.3.0", MIGRATIONS).map((m) => m.id).join(","), "0.2.0-to-0.3.0");
  assert.deepEqual(selectMigrations("0.3.0", "0.3.0", MIGRATIONS), []);
  assert.deepEqual(selectMigrations("0.4.0", "0.3.0", MIGRATIONS), []);
});

test("0.2.0 -> 0.3.0 dry-run and check modes report needed changes without mutating disk", async () => {
  const dir = makeFixtureRepo();
  try {
    const beforeManifest = readFileSync(join(dir, "daedalus.manifest.json"), "utf8");
    const plan = await run(runMigrations({ root: dir, mode: "dry-run", targetVersion: "0.3.0" }));
    assert.equal(plan.currentVersion, "0.2.0");
    assert.equal(plan.steps.length, 1);
    assert.equal(plan.steps[0]?.status, "needed");
    assert.deepEqual(plan.changedFiles, [
      "company/daedalus.json",
      "daedalus.manifest.json",
    ]);
    assert.equal(readFileSync(join(dir, "daedalus.manifest.json"), "utf8"), beforeManifest);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("0.2.0 -> 0.3.0 apply mode normalizes pin, leaves lifecycle_phase as declared or missing, and is strictly idempotent", async () => {
  const dir = makeFixtureRepo();
  try {
    const first = await run(runMigrations({ root: dir, mode: "apply", targetVersion: "0.3.0" }));
    assert.equal(first.steps[0]?.status, "applied");
    assert.equal(first.changedFiles.length, 2);

    const manifest = JSON.parse(readFileSync(join(dir, "daedalus.manifest.json"), "utf8")) as Record<string, unknown>;
    const legacy = JSON.parse(readFileSync(join(dir, "company", "daedalus.json"), "utf8")) as Record<string, unknown>;
    const itemA = JSON.parse(readFileSync(join(dir, "docs", "master", "roadmap", "items", "item-a.json"), "utf8")) as Record<string, unknown>;
    const itemB = JSON.parse(readFileSync(join(dir, "docs", "master", "roadmap", "items", "item-b.json"), "utf8")) as Record<string, unknown>;

    assert.equal(manifest.daedalusVersion, "0.3.0");
    assert.equal(legacy.version, "0.3.0");
    assert.equal(itemA.lifecycle_phase, undefined, "a missing lifecycle_phase stays missing: the phase is agreed intent");
    assert.equal(itemB.lifecycle_phase, "elaboration");

    // Second apply with explicit --from 0.2.0 must be a complete no-op (strict idempotency).
    const second = await run(runMigrations({ root: dir, mode: "apply", fromVersion: "0.2.0", targetVersion: "0.3.0" }));
    assert.equal(second.steps[0]?.status, "up-to-date");
    assert.deepEqual(second.changedFiles, []);

    // Auto-detected version is now 0.3.0 so no steps are needed.
    const third = await run(runMigrations({ root: dir, mode: "check", targetVersion: "0.3.0" }));
    assert.equal(third.currentVersion, "0.3.0");
    assert.deepEqual(third.steps, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("malformed JSON in daedalus.manifest.json fails closed with CannotRun", async () => {
  const dir = mkdtempSync(join(tmpdir(), "daedalus-mig-bad-"));
  try {
    writeFileSync(join(dir, "daedalus.manifest.json"), "{not-json");
    await assert.rejects(
      () => run(runMigrations({ root: dir, mode: "check", fromVersion: "0.2.0", targetVersion: "0.3.0" })),
      /not valid JSON/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI --check exits 1 before apply, --apply exits 0, and subsequent --check exits 0", () => {
  const dir = makeFixtureRepo();
  const cli = new URL("./cli.ts", import.meta.url).pathname;
  try {
    const checkBefore = spawnSync("node", [cli, "--root", dir, "--to", "0.3.0", "--check", "--json"], { encoding: "utf8" });
    assert.equal(checkBefore.status, 1, `expected exit 1, got ${checkBefore.status}: ${checkBefore.stderr}`);
    const beforePlan = JSON.parse(checkBefore.stdout) as MigrationPlan;
    assert.equal(beforePlan.steps[0]?.status, "needed");

    const applied = spawnSync("node", [cli, "--root", dir, "--to", "0.3.0", "--apply", "--json"], { encoding: "utf8" });
    assert.equal(applied.status, 0, `expected exit 0, got ${applied.status}: ${applied.stderr}`);
    const applyPlan = JSON.parse(applied.stdout) as MigrationPlan;
    assert.equal(applyPlan.steps[0]?.status, "applied");

    const checkAfter = spawnSync("node", [cli, "--root", dir, "--from", "0.2.0", "--to", "0.3.0", "--check", "--json"], { encoding: "utf8" });
    assert.equal(checkAfter.status, 0, `expected exit 0 after apply, got ${checkAfter.status}: ${checkAfter.stderr}`);
    const afterPlan = JSON.parse(checkAfter.stdout) as MigrationPlan;
    assert.equal(afterPlan.steps[0]?.status, "up-to-date");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
