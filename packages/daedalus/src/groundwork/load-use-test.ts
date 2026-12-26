// Loading a use: a use in the product imports nothing of the build kit (EE-420), so the runner checks its shape instead.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { runPromise } from "../../../kernel/src/ports/run.ts";
import { loadUse } from "./run-use.ts";

const temp = mkdtempSync(join(tmpdir(), "load-use-"));
after(() => { rmSync(temp, { recursive: true, force: true }); });
const load = (name: string, step: string) => {
  const file = join(temp, `${name}.use.ts`);
  writeFileSync(file, `export const use = { id: "u", who: "a test founder", wants: "w", world: (given) => given, steps: [${step}] };\n`);
  return runPromise(loadUse(file));
};

test("a use written as plain data is loaded as it stands", async () => {
  const use = await load("plain", `{ _tag: "Type", says: "I look", at: ["harness"], command: ["true"], sees: { exit: 0 } }`);
  assert.deepEqual(use.steps[0], { _tag: "Type", says: "I look", at: ["harness"], command: ["true"], sees: { exit: 0 } });
});
test("a misspelled field is refused by its name, because it would check nothing", async () => {
  await assert.rejects(load("misspelled", `{ _tag: "Type", says: "I look", at: ["harness"], command: ["true"], sees: { exits: 1 } }`), /exits/);
});
test("a step of no known kind, and a use with no step, are refused", async () => {
  await assert.rejects(load("unknown", `{ _tag: "Think", says: "I think", at: [], sees: {} }`), /Think|_tag|Type/);
  await assert.rejects(load("none", ""), /steps/);
});
