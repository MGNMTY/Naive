// Breaks each enforcer rule of check-decisions.ts on an in-memory repository (EE-357): an in-force decision names
// what fails when the repository disagrees with it, or is listed in decision-enforcers.json, a list that only shrinks.
//
//   node packages/daedalus/src/checks/check-decisions-enforcer-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { MemoryFs } from "../../../naive/src/core/effect/fs.ts";
import { checkEnforcers, ENFORCERS, type Enforcer } from "./check-decisions.ts";

const OWNERS = "# Debt\n\n## The owners\n\n| Owner | What it is |\n|---|---|\n| `F-master` | The master design |\n";

type Row = { id: string; status: string; enforcer?: Enforcer };

/** A repository at /r with the given decisions, the list, a test.ts that runs one check, a workflow and a model. */
const repo = (rows: readonly Row[], missing: readonly string[] = [], more: Record<string, string> = {}): Record<string, string> => {
  const files: Record<string, string> = {
    "/r/docs/decisions/log.json": JSON.stringify({ log: "Fixture", prefix: "EE" }),
    [`/r/${ENFORCERS}`]: JSON.stringify({ says: "fixture", missing }),
    "/r/docs/debt/README.md": OWNERS,
    "/r/test.ts": 'const steps = [["a check", "node", ["packages/naive/src/checks/check-run.ts"]]];\n',
    "/r/packages/naive/src/checks/check-run.ts": "// runs\n",
    "/r/packages/naive/src/checks/check-idle.ts": "// nothing runs it\n",
    "/r/.github/workflows/test.yml": "name: test\n",
    "/r/docs/master/daedalus/models/build/bug.cfg": "INIT Init\n",
    ...more,
  };
  for (const r of rows) files[`/r/docs/decisions/${r.id}.json`] = JSON.stringify({ date: "2026-12-17", decision: "d", ...r });
  return files;
};
const run = (files: Record<string, string>) => Effect.runPromise(Effect.provide(checkEnforcers("/r"), MemoryFs(files)));
const errors = async (rows: readonly Row[], missing: readonly string[] = []) => (await run(repo(rows, missing))).errors;

const CHECK: Enforcer = { kind: "check", target: "packages/naive/src/checks/check-run.ts" };

test("an in-force decision with no enforcer that the list does not hold fails, naming it", async () => {
  const out = await errors([{ id: "EE-001", status: "in-force" }]);
  assert.equal(out.length, 1);
  assert.match(out[0]!, /^enforcer-missing EE-001/);
});

test("a listed decision with no enforcer passes, and a proposed or superseded one needs none", async () => {
  assert.deepEqual(await errors([{ id: "EE-001", status: "in-force" }], ["EE-001"]), []);
  assert.deepEqual(await errors([{ id: "EE-002", status: "proposed" }, { id: "EE-003", status: "superseded" }]), []);
});

test("the list only shrinks: an id that now names an enforcer, or is not in force, is stale, and --fix drops it", async () => {
  const rows: Row[] = [{ id: "EE-001", status: "in-force", enforcer: CHECK }, { id: "EE-002", status: "proposed" }, { id: "EE-004", status: "in-force" }];
  const r = await run(repo(rows, ["EE-001", "EE-002", "EE-004", "EE-009"]));
  assert.deepEqual(r.errors.map((e) => e.split(" ").slice(0, 2).join(" ")), ["enforcer-stale EE-001", "enforcer-stale EE-002", "enforcer-stale EE-009"]);
  assert.deepEqual(r.next.missing, ["EE-004"]);
});

test("a check or test that nothing runs fails, and one test.ts or a workflow runs passes", async () => {
  const idle: Enforcer = { kind: "test", target: "packages/naive/src/checks/check-idle.ts" };
  assert.match((await errors([{ id: "EE-001", status: "in-force", enforcer: idle }])).join("\n"), /^enforcer-unrun EE-001 .*check-idle\.ts/);
  assert.deepEqual(await errors([{ id: "EE-001", status: "in-force", enforcer: CHECK }]), []);
  const ran = repo([{ id: "EE-001", status: "in-force", enforcer: idle }], [], { "/r/.github/workflows/test.yml": "run: node packages/naive/src/checks/check-idle.ts\n" });
  assert.deepEqual((await run(ran)).errors, []);
});

test("a target that is not a file fails", async () => {
  const gone: Enforcer = { kind: "check", target: "packages/naive/src/checks/check-gone.ts" };
  assert.match((await errors([{ id: "EE-001", status: "in-force", enforcer: gone }])).join("\n"), /^enforcer-absent EE-001 .*check-gone\.ts/m);
});

test("a gate is a workflow and a bug path is a TLC config in a view's models folder", async () => {
  assert.match((await errors([{ id: "EE-001", status: "in-force", enforcer: { kind: "gate", target: "test.ts" } }])).join("\n"), /^enforcer-gate EE-001/m);
  assert.deepEqual(await errors([{ id: "EE-001", status: "in-force", enforcer: { kind: "gate", target: ".github/workflows/test.yml" } }]), []);
  assert.match((await errors([{ id: "EE-001", status: "in-force", enforcer: { kind: "bug-path", target: "test.ts" } }])).join("\n"), /^enforcer-model EE-001/m);
  assert.deepEqual(await errors([{ id: "EE-001", status: "in-force", enforcer: { kind: "bug-path", target: "docs/master/daedalus/models/build/bug.cfg" } }]), []);
});

test("a decision that needs judgment names an owner the debt README lists", async () => {
  const judged = (owner: string): Enforcer => ({ kind: "needs-judgment", breaks: "a view that adopts a standard by another name", owner });
  assert.match((await errors([{ id: "EE-001", status: "in-force", enforcer: judged("F-nobody") }])).join("\n"), /^enforcer-owner EE-001 .*F-nobody/);
  assert.deepEqual(await errors([{ id: "EE-001", status: "in-force", enforcer: judged("F-master") }]), []);
});
