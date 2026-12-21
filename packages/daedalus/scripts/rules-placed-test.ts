// The repository's rule checks are in the build kit (EE-359, EE-361): the acceptance test of build record
// zones-daedalus-rules. It holds the move itself, not what the rules decide: the layer, stack, dependency, registry
// and stack-register checks sit here with the lists they read, none of them is left in the top-level scripts/, no
// file here still names a moved file at its old path, and the registry manifest points at the moved layer check.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
const HERE = "packages/daedalus/scripts";

/** Every file this move brings into this folder: its name here, and the path it had. */
export const MOVED: readonly (readonly [string, string])[] = [
  ["dependency-rules.ts", "scripts/dependency-rules.ts"],
  ["dependency-rules-test.ts", "scripts/dependency-rules-test.ts"],
  ["dependency-rules.json", "scripts/dependency-rules.json"],
  ["layer-rules.ts", "scripts/layer-rules.ts"],
  ["layer-rules-test.ts", "scripts/layer-rules-test.ts"],
  ["layer-rules.json", "scripts/layer-rules.json"],
  ["layers.json", "scripts/layers.json"],
  ["stack-rules.ts", "scripts/stack-rules.ts"],
  ["stack-rules-test.ts", "scripts/stack-rules-test.ts"],
  ["stack-rules.json", "scripts/stack-rules.json"],
  ["stack-layers.json", "scripts/stack-layers.json"],
  ["check-registries.ts", "scripts/check-registries.ts"],
  ["check-registries-test.ts", "scripts/check-registries-test.ts"],
  ["registries.json", "scripts/registries.json"],
  ["check-stack-register.ts", "scripts/check-stack-register.ts"],
  ["check-stack-register-test.ts", "scripts/check-stack-register-test.ts"],
  ["stack-register.json", "scripts/stack-register.json"],
];

test("no rule check or list is left in the top-level scripts/", () => {
  const left = MOVED.filter(([, was]) => existsSync(join(root, was))).map(([, was]) => was);
  assert.deepEqual(left, [], "still outside the build kit");
});

test("every rule check and list is in packages/daedalus/scripts/", () => {
  const missing = MOVED.filter(([now]) => !existsSync(join(root, HERE, now))).map(([now]) => now);
  assert.deepEqual(missing, [], `not in ${HERE}/`);
});

test("no file here names a moved file at its old path", () => {
  const names = MOVED.map(([now]) => now);
  const stale: string[] = [];
  const self = "rules-placed-test.ts"; // the MOVED table above names the old paths on purpose
  for (const file of readdirSync(join(root, HERE)).filter((f) => f !== self && (f.endsWith(".ts") || f.endsWith(".json")))) {
    const text = readFileSync(join(root, HERE, file), "utf8");
    for (const name of names) if (new RegExp(`(?<!daedalus/)scripts/${name.replace(".", "\\.")}`).test(text)) stale.push(`${file} names scripts/${name}`);
  }
  assert.deepEqual(stale, [], `each path a file here names is this folder's, not the top-level scripts/`);
});

test("the registry manifest reads the layer map and the layer check where they are now", () => {
  const manifest = JSON.parse(readFileSync(join(root, HERE, "registries.json"), "utf8")) as { registries: { id: string; in: string[]; check?: string }[] };
  const layers = manifest.registries.find((r) => r.id === "layers");
  assert.deepEqual(layers?.in, [`${HERE}/layers.json`]);
  assert.equal(layers?.check, `${HERE}/layer-rules.ts`);
});
