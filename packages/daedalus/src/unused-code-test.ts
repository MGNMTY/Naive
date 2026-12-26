/** The unused code EE-581 takes out is gone, what it leaves in place is here, and nothing names a file that left. */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "../../..");
const N = "packages/naive/src";
const LEFT = [
  `${N}/interfaces/demo/decision-harness.ts`, `${N}/interfaces/demo/live-agent.ts`, `${N}/interfaces/operator-console`,
  `${N}/engine/use-model.ts`, `${N}/engine/rename-relations.ts`, `${N}/store/connectors/service.ts`,
];

test("UC-1: none of the unused code is here", () => {
  assert.deepEqual(LEFT.filter((p) => existsSync(join(root, p))), []);
});

test("UC-2: the page naive dev serves is here, and naive dev still names it", () => {
  assert.ok(existsSync(join(root, N, "interfaces/demo/board.ts")));
  assert.match(readFileSync(join(root, N, "interfaces/cli/naive.ts"), "utf8"), /\.\.\/demo\/board\.ts/);
});

test("UC-3: an agent's write locked by a decision is tested without the demo", () => {
  assert.ok(existsSync(join(root, N, "interfaces/tests/decision-lock-test.ts")));
  assert.match(readFileSync(join(root, "test.ts"), "utf8"), /decision-lock-test\.ts/);
});

test("UC-4: no README names a file that left", () => {
  const names = ["decision-harness.ts", "live-agent.ts", "operator-console/", "use-model.ts", "rename-relations", "connectors/service"];
  const readmes = readdirSync(join(root, N), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("README.md"));
  assert.ok(readmes.length > 0, "no README was read");
  assert.deepEqual(readmes.flatMap((f) => names.filter((n) => readFileSync(join(root, N, f), "utf8").includes(n)).map((n) => `${f}: ${n}`)), []);
});
