// A compute task's rule that is an Effect (EE-542) and is worked out again while a person was asked about what it made
// (EE-582). On the real runner, the real door and a folder. The person is played by the test.
//   node packages/naive/src/engine/program/compute-effect-again-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, placeOf } from "./acts.ts";
import { leaving } from "./ask-first.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier);
/** Sets one project up for the supplier. A supplier with no price list makes the rule fail. */
const p = program({ id: "13.2.3", level: 3 }, { maxTries: 1, activities: { "13.2.3.1": activity({
  title: "Set up a project", entry: has(SUPPLIERS), exit: every(PROJECTS, "has a sponsor", (r) => (r.value["sponsor"] ? null : "has none")),
  tasks: {
    "13.2.3.1.N1": leaving(task.code.compute({
      title: "Set the project up", act: create(Project), reads: [Supplier],
      compute: (f) => {
        const name = String(f.records.get(SUPPLIERS)?.[0]?.value["name"]);
        return name === "none" ? Effect.fail(new CannotRun({ message: "the price list is empty" })) : Effect.succeed([{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: `TEST ONLY: ${name}` } }]);
      },
    }), ["sponsor"]),
    "13.2.3.1.N2": task.person({ title: "Say who answers for it", act: create(Project), reads: [Supplier], asks: { id: "sponsor", text: "Who answers for this project?" }, fill: ["sponsor"], confirm: {} }),
  },
}) } });

const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-effect-again-")), at = ventureFile(dir, `${PROJECTS}/boxes.json`);
  const put = (rel: string, v: unknown) => { const to = ventureFile(dir, rel); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, JSON.stringify(v)); };
  const supplier = (name: string) => put(`${SUPPLIERS}/sup-1.json`, { id: "sup-1", name, status: "approved" });
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  supplier("Boxes Ltd");
  // Each call is a program of its own that starts and ends, so what a run keeps has to outlive it.
  const once = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => { const rt = ManagedRuntime.make(programLayer(p, dir)); try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); } };
  return {
    supplier, run: () => once(),
    says: (t: RunTrace, said: Said) => once({ answer: { ...said, run: t.run!, wait: String(t.waitsOn), by: "ana" } }),
    project: (): Record<string, unknown> | null => (existsSync(at) ? JSON.parse(readFileSync(at, "utf8")) : null),
  };
};
const notes = (t: RunTrace): string => t.lines.map((l) => l.note).join("\n");
const yes: Said = { answer: "confirm", fill: { sponsor: "ana" } };

test("a rule that is an Effect is worked out again when what it rests on changed, and the yes is asked anew", async () => {
  const b = business(), t = await b.run();
  b.supplier("Crates Ltd");
  const again = await b.says(t, yes);
  assert.equal(b.project(), null, "a yes to what no longer stands writes nothing");
  await b.says(again, { answer: "confirm" });
  assert.deepEqual([b.project()?.["purpose"], b.project()?.["sponsor"]], ["TEST ONLY: Crates Ltd", "ana"]);
});

test("a rule that fails when it is worked out again leaves nothing to say yes to, and the run gives its reason", async () => {
  const b = business(), t = await b.run();
  b.supplier("none");
  const after = await b.says(t, yes);
  assert.equal(b.project(), null);
  assert.match(notes(after), /so it is worked out again\n[^\n]*\n13\.2\.3\.1\.N1: the price list is empty/, "the reason stands where the rule failed, before any later try");
  assert.ok(!after.lines.some((l) => l.wait === after.waitsOn && l.question?.kind === "confirm"), "nobody is asked to say yes to a record that is not there");
});
