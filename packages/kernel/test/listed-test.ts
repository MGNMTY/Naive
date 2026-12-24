// A test nobody runs proves nothing: every test of the kernel is the one file its own step of the root `test.ts` runs.
// The steps are read as text, because the kernel imports nothing outside itself.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

test("every test file of the kernel has a step of its own in test.ts", () => {
  const root = new URL("../", import.meta.url), here = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("-test.ts") && !f.includes("node_modules")).map((f) => `packages/kernel/${f}`);
  // `node a b` runs a alone, so a file after another one counts for nothing.
  const run = new Set([...readFileSync(new URL("../../test.ts", root), "utf8").matchAll(/^ {2}\[".*", "node", \["(packages\/kernel\/[^"]+)"/gm)].map((m) => m[1]!));
  assert.ok(here.length > 50, String(here.length));
  assert.deepEqual(here.filter((f) => !run.has(f)), []);
});
