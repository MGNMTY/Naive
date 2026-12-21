// The build kit's command-line tools are in the build kit (EE-359, EE-361): the acceptance test of build record
// zones-daedalus-tools. It holds the move itself, not what the tools do: each tool that can sit here does, none of
// them is left where it was, the inventory page's generator is gone with the page it rendered, a sub-folder that is
// a module of its own carries its manifest, and no tool here imports the top-level scripts/ or the root, because the root test runner and the preflight import this package and
// a unit cycle fails packages/daedalus/scripts/dependency-rules.ts. The measured shard seconds moved on into
// packages/daedalus/src/testing/ with build zones-daedalus-tools-2, which freed the root test runner from importing
// this folder, so a tool here may now import the root runner's step lists and only the top-level scripts/ is barred.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
const HERE = "packages/daedalus/scripts";

/** Every tool this move brings into this folder: where it is now, from this folder, and where it was. */
export const MOVED: readonly (readonly [string, string])[] = [
  ["build.ts", "scripts/build.ts"],
  ["build-test.ts", "scripts/build-test.ts"],
  ["md-reflow.ts", "scripts/md-reflow.ts"],
  ["md-reflow-test.ts", "scripts/md-reflow-test.ts"],
  ["tla.ts", "scripts/tla.ts"],
  ["tla-test.ts", "scripts/tla-test.ts"],
  ["to-ts.ts", "scripts/to-ts.ts"],
  ["to-ts-test.ts", "scripts/to-ts-test.ts"],
  ["vendored.ts", "scripts/vendored.ts"],
  ["vendored-test.ts", "scripts/vendored-test.ts"],
];

test("no tool is left where it was", () => {
  const left = MOVED.filter(([, was]) => existsSync(join(root, was))).map(([, was]) => was);
  assert.deepEqual(left, [], "still outside the build kit");
});

test("every tool is in packages/daedalus/scripts/", () => {
  const missing = MOVED.filter(([now]) => !existsSync(join(root, HERE, now))).map(([now]) => now);
  assert.deepEqual(missing, [], `not in ${HERE}/`);
});

test("the inventory page's generator is gone, because the page it rendered is", () => {
  for (const path of ["scripts/doc-inventory.ts", `${HERE}/doc-inventory.ts`, "docs/inventory"]) {
    assert.equal(existsSync(join(root, path)), false, `${path} is still here`);
  }
});

test("no tool here imports the top-level scripts/, so the unit graph stays acyclic", () => {
  const back = readdirSync(join(root, HERE)).filter((f) => f.endsWith(".ts")).filter((f) => {
    const text = readFileSync(join(root, HERE, f), "utf8");
    return /from\s+"\.\.\/\.\.\/\.\.\/scripts\//.test(text);
  });
  assert.deepEqual(back, [], "the preflight imports this package, so an import back is a cycle (packages/daedalus/scripts/dependency-rules.ts)");
});

test("the measured shard seconds are in the kit's testing phase, not here", () => {
  assert.equal(existsSync(join(root, HERE, "shard-seconds.ts")), false, "the root test runner would import this folder");
  assert.equal(existsSync(join(root, "packages/daedalus/src/testing/shard-seconds.ts")), true);
});

test("a sub-folder that is a module here carries its manifest, so placement.json gains no entry", () => {
  const folders = readdirSync(join(root, HERE), { withFileTypes: true }).filter((e) => e.isDirectory());
  const modules = folders.filter((e) => ["README.md", "module.json"].some((f) => existsSync(join(root, HERE, e.name, f))));
  const orphans = modules.filter((e) => !existsSync(join(root, HERE, e.name, "module.json")));
  assert.deepEqual(orphans.map((e) => e.name), [], "a README.md makes a folder a module, and a module with no module.json is an orphan (packages/daedalus/src/placement.ts)");
});
