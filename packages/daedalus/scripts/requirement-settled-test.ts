// Asked whether every requirement passes, the state command runs no proof while one requirement cannot pass whatever a
// run says, and still answers no. Asked for the states, or when every requirement could pass, it runs each proof.
//
//   node packages/daedalus/scripts/requirement-settled-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runPromise } from "../../effect-base/src/run.ts";
import { cannotPass, readRequirements, unmet, type Claimed } from "./requirement-state.ts";

const claimed = (proof: Claimed["proof"], absent: readonly string[] = []): Claimed => ({ id: "D1/gate/Shut", view: "D1", from: "f", says: "s", files: [], absent, proof });
const run = [["node", "t"]];

test("what no run can make pass: code that is not there, no test, a service nobody runs, and a stand-in", () => {
  assert.equal(cannotPass(claimed({ run })), false);
  assert.equal(cannotPass(claimed({ run, reaches: "gmail", receipt: "r" })), false);
  assert.equal(cannotPass(claimed({ run }, ["mayClose"])), true);
  assert.equal(cannotPass(claimed({ missing: "no test" })), true);
  assert.equal(cannotPass(claimed({ waitsFor: "neon" })), true);
  assert.equal(cannotPass(claimed({ run, standsInFor: "gmail" })), true);
});

/** One kind with the rule Shut, which has a test, and the rule Open, which has one only when `both`. */
async function withRepo(both: boolean, use: (root: string) => Promise<void>): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), "settled-"));
  const put = (file: string, text: string) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", ...args], { cwd: root });
  try {
    put("packages/a/gate.schema.json", "{}");
    put("packages/a/gate-test.ts", `// Shut${both ? ", Open" : ""}\nimport { test } from "node:test";\ntest("it holds", () => {});\n`);
    put("docs/master/D1-doors/kinds/gate.json", JSON.stringify({
      kind: "gate", machine: { from_schema: "gate" }, events: [], invariants: ["Shut", "Open"].map((tla) => ({ name: tla, tla, predicate: "a rule" })), operations: [], services: [], records: [], derived: [],
      fixtures: [{ path: "packages/a/gate-test.ts", scenario: "s", end_state: "e" }], model_steps: [], time: null, terms: [], scope: null, open: [], not_applicable: [],
    }));
    git("init", "-q"); git("add", "-A"); git("commit", "-q", "-m", "one");
    await use(root);
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test("with a requirement that has no test the answer is no, and nothing was run", () => withRepo(false, async (root) => {
  const quick = await runPromise(readRequirements(root, { run: true, allPassing: true }));
  assert.equal(quick.ran, 0);
  assert.equal(quick.cannot, 1);
  assert.ok(unmet(quick.requirements, true).some((r) => r.id === "D1/gate/Open"));
  const full = await runPromise(readRequirements(root, { run: true }));
  assert.equal(full.ran, 1, "without the question every proof is run");
  assert.deepEqual(unmet(full.requirements, true).map((r) => r.id), ["D1/gate/Open"]);
}));

test("when every requirement could pass, each proof is run before the answer is yes", () => withRepo(true, async (root) => {
  const all = await runPromise(readRequirements(root, { run: true, allPassing: true }));
  assert.equal(all.ran, 1);
  assert.equal(all.cannot, 0);
  assert.deepEqual(unmet(all.requirements, true), []);
}));
