// A run out of tries goes on by itself once a person writes by hand what it could not (./open-runs.ts, freedBy), and
// never because a program's run wrote something. The model is
// docs/master/B15-programs/models/out-of-tries/OutOfTries.tla.
//   node packages/naive/src/engine/program/out-of-tries-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { nodeFs, VentureFs } from "../../core/effect/fs.ts";
import { runSession } from "../../core/effect/program-run.ts";
import { record } from "../../core/provenance.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { SupportCase } from "../../records/types/support-case.record.ts";
import { ReturnAuthorisation } from "../../records/types/return-authorisation.record.ts";
import { create, placeOf } from "./acts.ts";
import { freedBy, openProgramRuns, sawOf } from "./open-runs.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const ORDERS = placeOf(PurchaseOrder), SUPPLIERS = placeOf(Supplier);
const order = (id: string, over: object = {}) => ({ id, supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft", ...over });
let tried = 0;
/** A process whose one task never manages to write the order. */
const stuck = program({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: { "4.2.4.1": activity({ title: "Order", entry: has(SUPPLIERS), exit: every(ORDERS, "is in dollars", (r) => (r.value["currency"] === "USD" ? null : "is not in dollars")), tasks: { "4.2.4.1.N1": task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [Supplier], compute: () => { tried++; return []; } }) } }) },
});
const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-tries-"));
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(`${SUPPLIERS}/sup-1.json`, { id: "sup-1", name: "Boxes Ltd", status: "approved" });
  const rt = ManagedRuntime.make(programLayer(stuck, dir, {}, layerMemory));
  const byRun = (id: string) => record(dir, { entity: `${ORDERS}/${id}.json`, route: `${ORDERS}/${id}`, activity: "write", agent: { kind: "agent", id: "a", via: "program", session: runSession({ run: "other", task: "N1" }) } });
  return { dir, put, byRun, run: () => rt.runPromise(runProgram(stuck, dir)), freed: () => Effect.runPromise(openProgramRuns(dir).pipe(Effect.map((rs) => rs[0]?.wait?.freed ?? null), Effect.provideService(VentureFs, nodeFs))), end: () => rt.dispose() };
};

test("a record written by hand lets a stuck run finish, and asking again before that tries nothing", async () => {
  const b = business(); tried = 0;
  const first = await b.run();
  assert.equal(first.waitsOn, "end-or-retry/4.2.4.1/1"); assert.match(first.lines.at(-1)!.note, /to write it by hand/);
  assert.equal((await b.run()).waitsOn, first.waitsOn); assert.deepEqual([tried, await b.freed()], [1, null]);
  b.put(`${ORDERS}/po-1.json`, order("po-1"));
  assert.equal(await b.freed(), `${ORDERS}/po-1`);
  const after = await b.run();
  assert.deepEqual([after.outcome, after.run], ["done", first.run]);
  await b.end();
});

test("a record that does not settle it is tried once, and then the run waits again", async () => {
  const b = business();
  await b.run();
  b.put(`${ORDERS}/po-1.json`, order("po-1", { currency: "EUR" }));
  assert.equal((await b.run()).waitsOn, "end-or-retry/4.2.4.1/2");
  const again = await b.run();
  assert.equal(again.waitsOn, "end-or-retry/4.2.4.1/2"); assert.equal(again.lines.filter((l) => l.op === "compute").length, 2, "one batch of tries for itself and one for what the person wrote");
  await b.end();
});

test("what another run wrote wakes nobody, until a person changes it", async () => {
  const b = business(); tried = 0;
  await b.run();
  b.put(`${ORDERS}/po-1.json`, order("po-1")); b.byRun("po-1");
  assert.equal(await b.freed(), null); assert.equal((await b.run()).outcome, "waiting"); assert.equal(tried, 1);
  b.put(`${ORDERS}/po-1.json`, order("po-1", { supplier: "sup-2" }));
  assert.equal(await b.freed(), `${ORDERS}/po-1`);
  await b.end();
});

test("a record that belongs to another case frees nothing", async () => {
  const b = business(), REPLIES = placeOf(ReturnAuthorisation), subject = { type: SupportCase.id, id: "m1" };
  const waits = { wait: "end-or-retry/6.2.2.2/1", since: "2026-12-23T00:00:00Z", lines: [{ wait: "end-or-retry/6.2.2.2/1", saw: sawOf([REPLIES], new Map(), subject) }] };
  const freed = () => Effect.runPromise(freedBy(b.dir, waits).pipe(Effect.provideService(VentureFs, nodeFs)));
  const reply = (id: string) => b.put(`${REPLIES}/reply-${id}.json`, { id: `reply-${id}`, case: id, body: "Hello", status: "drafted" });
  reply("m2"); assert.equal(await freed(), null);
  reply("m1"); assert.equal(await freed(), `${REPLIES}/reply-m1`);
  await b.end();
});
