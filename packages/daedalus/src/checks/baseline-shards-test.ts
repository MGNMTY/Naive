// Acceptance test for daedalus-baseline-shards: the docs baselines that 40 or more open spec pull requests each
// edited are one file per subject, and each keeps its shrink-only rule. The sixth, view-sections, reached zero and is
// retired (view-sections-retired).
//
//   node packages/daedalus/src/checks/baseline-shards-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../../..", import.meta.url).pathname;

const SHARDED = [
  ["packages/daedalus/src/checks/design-docs.json", "packages/daedalus/src/checks/design-docs"],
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

test("a shard names its own subject, so a spec pull request edits only its view's file", async () => {
  const { shardName } = await import("../baseline-shards.ts");
  for (const [, dir] of SHARDED) {
    for (const file of readdirSync(join(root, dir)).filter((f) => f.endsWith(".json"))) {
      const [subject] = Object.values(JSON.parse(readFileSync(join(root, dir, file), "utf8")) as Record<string, unknown>);
      assert.equal(typeof subject, "string", dir + "/" + file + " names no subject");
      assert.equal(shardName(String(subject)), file, dir + "/" + file + " is not named after its subject");
    }
  }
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

test("the view-sections baseline is retired: no folder, no old file and no registration", () => {
  const dir = "packages/daedalus/src/checks/view-sections";
  assert.ok(!existsSync(join(root, dir)), dir + "/ is back");
  assert.ok(!existsSync(join(root, dir + ".json")), dir + ".json is back");
  const registry = readFileSync(join(root, "packages/daedalus/scripts/preflight-baselines.ts"), "utf8");
  assert.ok(!registry.includes(dir + "/"), dir + "/ is still registered");
});
