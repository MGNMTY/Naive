// The build gates are in the build kit (EE-359, EE-361): the acceptance test of build record
// zones-daedalus-gates-2. It holds the move itself, not what the gates decide: the preflight and its five tests, the
// claim command and its two tests, the decision ledger generator and its test, and the roadmap's derived state and its
// three tests sit here, none of them is left in the top-level scripts/, no file here imports the top-level scripts/ or
// the root, and the product imports none of them, because the product never imports the build kit (A5, EE-353).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
const HERE = "packages/daedalus/scripts";

/** Every gate this move brings into this folder: its name here, and the path it had. */
export const MOVED: readonly (readonly [string, string])[] = [
  ["preflight.ts", "scripts/preflight.ts"],
  ["preflight-test.ts", "scripts/preflight-test.ts"],
  ["preflight-frozen-test.ts", "scripts/preflight-frozen-test.ts"],
  ["preflight-generated-test.ts", "scripts/preflight-generated-test.ts"],
  ["preflight-lock-test.ts", "scripts/preflight-lock-test.ts"],
  ["preflight-shrink-test.ts", "scripts/preflight-shrink-test.ts"],
  ["claims.ts", "scripts/claims.ts"],
  ["claims-test.ts", "scripts/claims-test.ts"],
  ["claims-take-test.ts", "scripts/claims-take-test.ts"],
  ["decisions.ts", "scripts/decisions.ts"],
  ["decisions-test.ts", "scripts/decisions-test.ts"],
  ["roadmap-state.ts", "scripts/roadmap-state.ts"],
  ["roadmap-state-test.ts", "scripts/roadmap-state-test.ts"],
  ["roadmap-state-plan-test.ts", "scripts/roadmap-state-plan-test.ts"],
  ["roadmap-state-accept-test.ts", "scripts/roadmap-state-accept-test.ts"],
];

/** Every file of the build kit's scripts folder, as a repository path. */
const here = (): string[] => readdirSync(join(root, HERE), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => join(e.parentPath, e.name).slice(root.length).replace(/^\/+/, ""));

test("no gate is left in the top-level scripts/", () => {
  const left = MOVED.filter(([, was]) => existsSync(join(root, was))).map(([, was]) => was);
  assert.deepEqual(left, [], "still outside the build kit");
});

test("every gate is in packages/daedalus/scripts/", () => {
  const missing = MOVED.filter(([now]) => !existsSync(join(root, HERE, now))).map(([now]) => now);
  assert.deepEqual(missing, [], `not in ${HERE}/`);
});

test("no gate here imports the top-level scripts/ or the root, so the unit graph stays acyclic", () => {
  const back = MOVED.map(([now]) => join(HERE, now))
    .filter((f) => /from\s+"(\.\.\/)+(scripts\/|test\.ts)/.test(readFileSync(join(root, f), "utf8")));
  assert.deepEqual(back, [], "the root test runner imports this package, so an import back is a cycle (packages/daedalus/scripts/dependency-rules.ts)");
});

test("the product imports no gate, because the product never imports the build kit", () => {
  const product = readdirSync(join(root, "packages/naive/src"), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && (e.name.endsWith(".ts") || e.name.endsWith(".mjs")))
    .map((e) => join(e.parentPath, e.name));
  const importers: string[] = [];
  for (const file of product) {
    const text = readFileSync(file, "utf8");
    for (const [now] of MOVED) {
      if (new RegExp(`from\\s+"[^"]*${HERE}/${now.replace(".", "\\.")}"`).test(text)) {
        importers.push(`${file.slice(root.length)} imports ${now}`);
      }
    }
  }
  assert.deepEqual(importers, [], "A5, EE-353: the core never imports an extension");
});

test("no file here names a moved gate at its old path", () => {
  const self = `${HERE}/build-gates-placed-test.ts`; // the MOVED table above names the old paths on purpose
  const stale: string[] = [];
  for (const file of here().filter((f) => f !== self && (f.endsWith(".ts") || f.endsWith(".json")))) {
    const text = readFileSync(join(root, file), "utf8");
    for (const [now] of MOVED) {
      if (new RegExp(`(?<!daedalus/)scripts/${now.replace(".", "\\.")}`).test(text)) stale.push(`${file} names scripts/${now}`);
    }
  }
  assert.deepEqual(stale, [], "each path a file here names is this folder's, not the top-level scripts/");
});
