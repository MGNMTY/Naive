// The CI path classifier and the ship tooling are in the build kit (EE-359, EE-361): the acceptance test of build
// record zones-daedalus-gates. It holds the move itself, not what the tools do: the classifier and its two tests are
// here and not in the top-level scripts/, the ship tooling is here as its own module with a manifest, so
// packages/daedalus/src/placement.json loses its scripts/ship entry and gains none, and the dead docs/design check is
// gone with the folder it read. Nothing here imports the top-level scripts/ or the root: the preflight and the root
// test runner import this package, so an import back is a unit cycle (packages/daedalus/scripts/dependency-rules.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
const HERE = "packages/daedalus/scripts";

/** Every file this move brings into the build kit: where it is now, from this folder, and where it was. */
export const MOVED: readonly (readonly [string, string])[] = [
  ["ci-paths.ts", "scripts/ci-paths.ts"],
  ["ci-paths-test.ts", "scripts/docs-suite-test.ts"],
  ["ci-plan-data-test.ts", "scripts/ci-plan-data-test.ts"],
  ["ship/README.md", "scripts/ship/README.md"],
  ["ship/cycle-times.sh", "scripts/ship/cycle-times.sh"],
  ["ship/pr-watchdog.ts", "scripts/ship/pr-watchdog.ts"],
  ["ship/pr-watchdog-test.ts", "scripts/ship/pr-watchdog-test.ts"],
];

/** The docs/design check: dead once docs/design/ was deleted, so the move deletes it rather than carrying it over. */
const DESIGN_CHECK: readonly string[] = ["scripts/docs-suite.ts", `${HERE}/docs-suite.ts`, "docs/design"];

/** The helpers that check served only the design docs. */
const DESIGN_HELPERS: readonly string[] = ["isDesignDoc", "designReport", "citedPaths", "commandNames"];

test("nothing is left where it was", () => {
  const left = MOVED.filter(([, was]) => existsSync(join(root, was))).map(([, was]) => was);
  assert.deepEqual(left, [], "still outside the build kit");
});

test("every file is in packages/daedalus/scripts/", () => {
  const missing = MOVED.filter(([now]) => !existsSync(join(root, HERE, now))).map(([now]) => now);
  assert.deepEqual(missing, [], `not in ${HERE}/`);
});

test("the docs/design check is gone, because the folder it read is", () => {
  for (const path of DESIGN_CHECK) assert.equal(existsSync(join(root, path)), false, `${path} is still here`);
});

test("the classifier holds no helper that only the design check used", () => {
  const text = readFileSync(join(root, HERE, "ci-paths.ts"), "utf8");
  const kept = DESIGN_HELPERS.filter((name) => text.includes(name));
  assert.deepEqual(kept, [], "dead with the design check");
});

test("the ship tooling carries a manifest, so placement.json gains no entry", () => {
  const manifest = JSON.parse(readFileSync(join(root, HERE, "ship/module.json"), "utf8")) as { realizes?: unknown; zone?: unknown };
  assert.deepEqual(manifest.realizes, ["D11"]);
  assert.equal(manifest.zone, "product");
});

test("nothing moved here imports the top-level scripts/ or the root, so the unit graph stays acyclic", () => {
  const folder = join(root, HERE, "ship");
  const files = [...MOVED.map(([now]) => join(root, HERE, now)), ...readdirSync(folder).map((f) => join(folder, f))];
  const back = files.filter((f) => f.endsWith(".ts")).filter((f) => /from\s+"(\.\.\/)+(scripts\/|test\.ts)/.test(readFileSync(f, "utf8")));
  assert.deepEqual(back, [], "the root test runner and the preflight import this package, so an import back is a cycle");
});
