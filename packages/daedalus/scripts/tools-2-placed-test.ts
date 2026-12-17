// The build kit's remaining command-line tools are in the build kit (EE-359, EE-361): the acceptance test of build
// record zones-daedalus-tools-2. It holds the move itself, not what the tools do: the quick check, the shard balance
// test, the ledger splitter, the Effect codemods and the Lean graph generator sit here, none of them is left in the
// top-level scripts/ apart from the one-line entry the zones entry keeps for the quick check, the measured shard
// seconds the root test runner reads have left this folder so nothing at the root imports it, and the codemods carry
// their manifest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
const HERE = "packages/daedalus/scripts";

/** Every tool this move brings into this folder: its name here, and the path it had. */
export const MOVED: readonly (readonly [string, string])[] = [
  ["quick-check.ts", "scripts/quick-check.ts"],
  ["quick-check-test.ts", "scripts/quick-check-test.ts"],
  ["shard-balance-test.ts", "scripts/shard-balance-test.ts"],
  ["split-ledgers.ts", "scripts/split-ledgers.ts"],
  ["split-ledgers-test.ts", "scripts/split-ledgers-test.ts"],
  ["graph-lean.ts", "scripts/graph-lean.ts"],
  ["effect-codemods", "scripts/effect-codemods"],
];

/** The one old path the zones entry keeps, as a one-line entry that runs the moved tool. */
const ENTRY = "scripts/quick-check.ts";

test("every tool is in packages/daedalus/scripts/", () => {
  const missing = MOVED.filter(([now]) => !existsSync(join(root, HERE, now))).map(([now]) => now);
  assert.deepEqual(missing, [], `not in ${HERE}/`);
});

test("no tool is left in the top-level scripts/, apart from the quick check's one-line entry", () => {
  const left = MOVED.filter(([, was]) => was !== ENTRY && existsSync(join(root, was))).map(([, was]) => was);
  assert.deepEqual(left, [], "still outside the build kit");
});

test("the root's quick-check entry only hands off to the moved tool", () => {
  assert.equal(existsSync(join(root, ENTRY)), true, `${ENTRY} is the one-line entry the zones entry keeps`);
  const lines = readFileSync(join(root, ENTRY), "utf8").split("\n").map((l) => l.trim()).filter(Boolean).filter((l) => !l.startsWith("//"));
  assert.deepEqual(lines, [`import "../${HERE}/quick-check.ts";`], "the entry runs the moved tool and holds no logic of its own");
});

test("the measured shard seconds have left this folder, so nothing at the root imports it", () => {
  assert.equal(existsSync(join(root, HERE, "shard-seconds.ts")), false, "the root test runner would import this folder");
  assert.equal(existsSync(join(root, "packages/daedalus/src/testing/shard-seconds.ts")), true, "the test runner reads them from the kit's testing phase");
  assert.match(readFileSync(join(root, "test.ts"), "utf8"), /from "\.\/packages\/daedalus\/src\/testing\/shard-seconds\.ts"/);
});

test("a tool here imports the root test runner, not the top-level scripts/", () => {
  const back = readdirSync(join(root, HERE)).filter((f) => f.endsWith(".ts")).filter((f) => /from\s+"\.\.\/\.\.\/\.\.\/scripts\//.test(readFileSync(join(root, HERE, f), "utf8")));
  assert.deepEqual(back, [], "the top-level scripts/ imports this folder, so an import back is a cycle (packages/daedalus/scripts/dependency-rules.ts)");
  assert.match(readFileSync(join(root, HERE, "quick-check.ts"), "utf8"), /from "\.\.\/\.\.\/\.\.\/test\.ts"/);
});

test("the codemods carry their manifest, so placement.json gains no entry", () => {
  const codemods = join(root, HERE, "effect-codemods");
  assert.equal(existsSync(join(codemods, "README.md")), true, "the codemods keep their README");
  const manifest = JSON.parse(readFileSync(join(codemods, "module.json"), "utf8")) as { realizes: string[]; zone: string };
  assert.equal(manifest.zone, "product");
  assert.ok(manifest.realizes.length > 0, "a module names the views it realizes");
});

test("no file here names a moved tool at its old path", () => {
  const self = `${HERE}/tools-2-placed-test.ts`; // the MOVED table above names the old paths on purpose
  const files = [HERE, `${HERE}/effect-codemods`].flatMap((dir) => readdirSync(join(root, dir)).map((f) => `${dir}/${f}`));
  const stale: string[] = [];
  for (const file of files.filter((f) => f !== self && /\.(ts|json|md)$/.test(f))) {
    const text = readFileSync(join(root, file), "utf8");
    for (const [, was] of MOVED) {
      if (was === ENTRY) continue; // the root entry keeps that path
      if (new RegExp(`(?<!daedalus/)${was.replace(/\./g, "\\.")}`).test(text)) stale.push(`${file} names ${was}`);
    }
  }
  assert.deepEqual(stale, [], "each path a file here names is this folder's, not the top-level scripts/");
});
