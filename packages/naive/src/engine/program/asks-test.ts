// A process that asks a question of a record type sees only the records it means: in what its tasks work on, in what its
// checks judge, and in what wakes a run that waits. The same on a database is the last test beside Strategy 1.1.4.
//   node packages/naive/src/engine/program/asks-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { nodeFs, VentureFs } from "../../core/effect/fs.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, placeOf } from "./acts.ts";
import { newsSince, openProgramRuns, seenOf } from "./open-runs.ts";
import { activity, answers, asking, askedOf, every, has, process as program, task, type Question, type Rec } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const ORDERS = placeOf(PurchaseOrder), SUPPLIERS = placeOf(Supplier);
const order = (id: string, supplier: string, currency = "USD") => ({ id, supplier, currency, lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" });
let worked: string[] = [];
/** A process that asks only for the orders of one supplier, and whose one task never writes any. */
const ours = program({ id: "4.2.4", level: 3 }, {
  maxTries: 1, asks: [asking(PurchaseOrder, { supplier: "sup-1" })],
  activities: { "4.2.4.1": activity({ title: "Order", entry: has(SUPPLIERS), exit: every(ORDERS, "is in dollars", (r) => (r.value["currency"] === "USD" ? null : "is not in dollars")),
    tasks: { "4.2.4.1.N1": task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [Supplier], mayRead: [PurchaseOrder], compute: (f) => { worked = (f.records.get(ORDERS) ?? []).map((r) => r.id); return []; } }) } }) },
});
const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-asks-"));
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(`${SUPPLIERS}/sup-1.json`, { id: "sup-1", name: "Boxes Ltd", status: "approved" });
  const rt = ManagedRuntime.make(programLayer(ours, dir, {}, layerMemory)), files = Effect.provideService(VentureFs, nodeFs);
  return { dir, put, run: () => rt.runPromise(runProgram(ours, dir)), freed: () => Effect.runPromise(openProgramRuns(dir).pipe(Effect.map((rs) => rs[0]?.wait?.freed ?? null), files)),
    news: (saw: unknown) => Effect.runPromise(newsSince(dir, { wait: "confirm/x/1", since: "2026-12-26T00:00:00Z", lines: [], saw } as never).pipe(files)), end: () => rt.dispose() };
};

test("another supplier's order is in nothing the process works on, and meets none of its checks", async () => {
  const b = business();
  b.put(`${ORDERS}/theirs.json`, order("theirs", "sup-2"));
  assert.equal((await b.run()).waitsOn, "end-or-retry/4.2.4.1/1"); assert.deepEqual(worked, []);
  await b.end();
});

test("a run that waits goes on for an order it asks for, and for no other, there before or written since", async () => {
  const b = business();
  b.put(`${ORDERS}/theirs.json`, order("theirs", "sup-2"));
  await b.run();
  assert.equal(await b.freed(), null);
  b.put(`${ORDERS}/theirs-too.json`, order("theirs-too", "sup-2")); assert.equal(await b.freed(), null);
  b.put(`${ORDERS}/ours.json`, order("ours", "sup-1")); assert.equal(await b.freed(), `${ORDERS}/ours`);
  assert.equal((await b.run()).outcome, "done");
  await b.end();
});

test("a person's question is out of date when a record it asks for changed, and not when another did", async () => {
  const b = business(), mine: Rec = { id: "ours", value: order("ours", "sup-1") };
  b.put(`${ORDERS}/ours.json`, mine.value); b.put(`${ORDERS}/theirs.json`, order("theirs", "sup-2"));
  const saw = seenOf(new Map([[ORDERS, [mine]]]), undefined, askedOf(ours));
  assert.equal(await b.news(saw), false);
  b.put(`${ORDERS}/theirs.json`, order("theirs", "sup-2", "EUR")); assert.equal(await b.news(saw), false);
  b.put(`${ORDERS}/ours.json`, order("ours", "sup-1", "EUR")); assert.equal(await b.news(saw), true);
  await b.end();
});

test("a question means the records that hold every value it names, and no question means them all", () => {
  const r: Rec = { id: "a", value: { from: "1.1.4.3", wants: "vision" } };
  const asked: readonly (Question | undefined)[] = [undefined, { from: "1.1.4.3" }, { from: "1.1.4.3", wants: "vision" }, { from: "1.1.4.3", wants: "goal" }, { about: "x" }];
  assert.deepEqual(asked.map((q) => answers(q, r)), [true, true, true, false, false]);
});
