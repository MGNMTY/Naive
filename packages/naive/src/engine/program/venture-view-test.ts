// A program that reads what venture.json holds for a view of it (../venture-views.ts): the business's core statements and
// its industry are record types with no file of their own. What must hold: a task reads them as one record named for its
// type, only the view's own fields are in it, a business that has said none of them has no such record, and an import of
// the type finds the same record.
//   node packages/naive/src/engine/program/venture-view-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, ManagedRuntime, Option } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { Request } from "../../records/types/request.record.ts";
import { VentureCore } from "../../records/types/venture-core.record.ts";
import { create, placeOf } from "./acts.ts";
import { importRecord } from "./import.ts";
import { activity, every, has, process, task, type Facts } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

// The router is reached by path, as door-migration-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const CORE = "strategy/core", VENTURE = { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } };
const promiseOf = (f: Facts): unknown => f.records.get(CORE)?.[0]?.value["promise"];
const read = task.code.compute({
  title: "Ask for what the promise needs", act: create(Request), reads: [],
  compute: (f) => [{ id: "for-the-promise", value: { id: "for-the-promise", wants: "bug", about: String(promiseOf(f)), from: "4.2.4", status: "requested" } }],
});
const program = process({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: { "4.2.4.1": activity({ title: "Read", entry: has(CORE), exit: every(placeOf(Request), "is there", () => null), tasks: { "4.2.4.1.N1": { ...read, reads: [CORE] } } }) },
});
const business = (more: Readonly<Record<string, unknown>>) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-view-"));
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ ...VENTURE, ...more }));
  const rt = ManagedRuntime.make(programLayer(program, dir, {}, layerMemory)), asked = join(dir, placeOf(Request), "for-the-promise.json");
  return { dir, run: () => rt.runPromise(runProgram(program, dir)), asked: () => (existsSync(asked) ? JSON.parse(readFileSync(asked, "utf8")) as { about: string } : null), get: rt, end: () => rt.dispose() };
};

test("a task reads a view of venture.json as one record, with the view's own fields", async () => {
  const b = business({ core: { promise: "Books that balance by Friday" }, brand: { tagline: "Done by Friday" } });
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.asked()?.about, "Books that balance by Friday");
  const found = await b.get.runPromise(importRecord(b.dir, VentureCore, { element: "4.2.4", run: "r1" }, { required: true, today: "2026-12-23" }));
  assert.deepEqual(Option.getOrThrow(found).map((r) => [r.id, r.value]), [["venture-core", { promise: "Books that balance by Friday", tagline: "Done by Friday" }]]);
  await b.end();
});

test("a business that has said none of it has no such record, so the work that needs it waits", async () => {
  const b = business({ core: { promise: "" } });
  const t = await b.run();
  assert.equal(t.outcome, "waiting");
  assert.equal(b.asked(), null);
  await b.end();
});
