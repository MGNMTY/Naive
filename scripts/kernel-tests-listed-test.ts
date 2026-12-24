// A test nobody runs proves nothing: every test of the kernel is the one file its own step of `test.ts` runs.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { steps } from "../test.ts";

test("every test file of the kernel has a step of its own in test.ts", () => {
  const root = new URL("../packages/kernel/", import.meta.url), here = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("-test.ts") && !f.includes("node_modules")).map((f) => `packages/kernel/${f}`);
  // `node a b` runs a alone, so only the first file counts, or every one after `--test`.
  const run = new Set(steps.flatMap(([, , args]) => (args[0] === "--test" ? args.slice(1) : args.slice(0, 1))));
  assert.ok(here.length > 50, String(here.length));
  assert.deepEqual(here.filter((f) => !run.has(f)), []);
});
