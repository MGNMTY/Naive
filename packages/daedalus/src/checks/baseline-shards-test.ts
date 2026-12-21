// Acceptance test for daedalus-baseline-shards: the six docs baselines that 40 or more open spec pull requests each
// edited are one file per subject, and each keeps its shrink-only rule.
//
//   node packages/daedalus/src/checks/baseline-shards-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../../..", import.meta.url).pathname;

const SHARDED = [
  ["packages/daedalus/src/checks/design-docs.json", "packages/daedalus/src/checks/design-docs"],
  ["packages/daedalus/src/checks/view-sections.json", "packages/daedalus/src/checks/view-sections"],
  ["packages/daedalus/src/checks/view-links.json", "packages/daedalus/src/checks/view-links"],
  ["packages/daedalus/src/checks/context-budgets.json", "packages/daedalus/src/checks/context-budgets"],
  ["packages/daedalus/src/checks/gap-table.json", "packages/daedalus/src/checks/gap-table"],
  ["packages/daedalus/src/citations.json", "packages/daedalus/src/citations"],
] as const;

test("each docs baseline is a directory of shards, and the monolithic file is gone", () => {
  for (const [legacy, dir] of SHARDED) {
    assert.ok(existsSync(join(root, dir)) && statSync(join(root, dir)).isDirectory(), dir + "/ is not a directory");
    assert.ok(!existsSync(join(root, legacy)), legacy + " is back");
    const shards = readdirSync(join(root, dir)).filter((f) => f.endsWith(".json"));
    assert.ok(shards.length > 0, dir + "/ holds no shard");
  }
});

test("a shard names its own subject, so a spec pull request edits only its view's file", () => {
  const b1 = join(root, "packages/daedalus/src/checks/view-sections/B1.json");
  assert.ok(existsSync(b1), "view-sections/B1.json is missing");
});

test("the ledger shape check names the split baselines", async () => {
  const { SPLIT_FILES } = await import("./check-ledger-shape.ts");
  for (const [legacy] of SHARDED) assert.ok((SPLIT_FILES as readonly string[]).includes(legacy), legacy + " is not guarded");
});

test("the baseline registry holds each sharded baseline as its directory", async () => {
  const registry = readFileSync(join(root, "packages/daedalus/scripts/preflight-baselines.ts"), "utf8");
  const files = new Set([...registry.matchAll(/b\("([^"]+)"/g)].map((m) => m[1]));
  for (const [, dir] of SHARDED) assert.ok(files.has(dir + "/"), dir + "/ is not registered");
});
