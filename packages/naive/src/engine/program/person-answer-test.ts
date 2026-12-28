// What a run does with a person's answer (./run.ts): the question shows the record, an answer is judged and dated on
// the day it arrives, a yes that cannot stand is sent back with the reason and what the person gave is kept, and a draft
// is found on every folder layout.
//   node packages/naive/src/engine/program/person-answer-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ventureFile } from "../../core/venture-paths.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import { answerOf, programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const ORDERS = placeOf(PurchaseOrder);
const order = { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" };
/** This business holds every order for a person, by a rule of its own. A program would otherwise keep its own draft of one live (EE-531). */
const HOLDS = { gate: { rules: [{ id: "all-orders", routes: [`${ORDERS}/**`], actors: ["agent"], then: "draft", why: "Ana reads every order" }] } };
const buy = program({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: {
    "4.2.4.1": activity({ title: "Order", entry: has(placeOf(Supplier)), exit: every(ORDERS, "is approved", (r) => (r.value.status === "approved" ? null : "not approved")), tasks: {
      "4.2.4.1.N1": task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [], compute: () => [{ id: order.id, value: order }] }),
      "4.2.4.1.N2": task.person({
        title: "Approve the spend", act: modify(PurchaseOrder, ["status", "ordered_on", "delivery_date", "lines", "note"]), reads: [PurchaseOrder], asks: { id: "spend", text: "Place this order?" },
        fill: ["delivery_date", "lines"], mayFill: ["note"], only: (r) => r.value.status === "draft",
        shows: (r) => `10 boxes, expected ${String(r.value.delivery_date ?? "on no day yet")}`,
        refuses: (r, f) => (String(r.value.delivery_date ?? "9") < f.today ? `it cannot be expected on ${String(r.value.delivery_date)}, which has passed` : null),
        confirm: (r, f, by) => ({ status: "approved", ordered_on: f.today, note: `${by}: ${String(r.value.note ?? "no note")}` }),
      }),
    } }),
  },
});

const business = (layout?: "structured" | "hidden") => {
  const dir = mkdtempSync(join(tmpdir(), "naive-answer-"));
  const raw = (at: string, v: unknown) => { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(v)); };
  raw(join(dir, layout === "hidden" ? ".naive/business.json" : "venture.json"), { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", ...(layout ? { layout } : {}), layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  raw(ventureFile(dir, `${placeOf(Supplier)}/sup-1.json`), { id: "sup-1", name: "Boxes Ltd", status: "approved" });
  raw(ventureFile(dir, "naive.config.json"), HOLDS);
  const rt = ManagedRuntime.make(programLayer(buy, dir, {}, layerMemory));
  const at = (day: string) => { process.env.NAIVE_NOW = `${day}T09:00:00Z`; };
  return {
    dir, at,
    run: () => rt.runPromise(runProgram(buy, dir)),
    says: (t: RunTrace, said: Said & { readonly by?: string }) => rt.runPromise(runProgram(buy, dir, { answer: { run: t.run!, wait: String(t.waitsOn), by: "ana", ...said } })),
    order: () => JSON.parse(readFileSync(ventureFile(dir, `${ORDERS}/po-1.json`), "utf8")) as Record<string, unknown>,
    /** What accepting the held draft leaves: the record live and no draft. */
    accept: (v: unknown) => { rmSync(ventureFile(dir, "_drafts/supply-chain__purchase-orders__po-1.json.draft"), { force: true }); raw(ventureFile(dir, `${ORDERS}/po-1.json`), v); },
    /** The order as it waits: the held draft, or the live record where the door took it. */
    draftOf: () => JSON.parse(readFileSync(((f) => existsSync(f) ? f : ventureFile(dir, `${ORDERS}/po-1.json`))(ventureFile(dir, "_drafts/supply-chain__purchase-orders__po-1.json.draft")), "utf8")) as Record<string, unknown>,
    draft: () => ventureFile(dir, "_drafts/supply-chain__purchase-orders__po-1.json.draft"),
    end: () => { delete process.env.NAIVE_NOW; return rt.dispose(); },
  };
};
const question = (t: RunTrace): string => t.lines.findLast((l) => l.wait === t.waitsOn)?.note ?? "";

for (const layout of [undefined, "structured", "hidden"] as const) test(`a held draft is asked about on the ${layout ?? "flat"} layout, and the question shows it`, async () => {
  const b = business(layout);
  b.at("2026-12-01");
  const t = await b.run();
  assert.match(t.waitsOn ?? "", /^confirm\/4\.2\.4\.1\.N2/, t.why);
  assert.match(question(t), /Place this order\?\npo-1: 10 boxes, expected on no day yet\nWaiting on a person to confirm or reject po-1$/);
  await b.end();
});

test("an answer is dated on the day it is given, not the day it was asked, and knows who gave it", async () => {
  const b = business();
  b.at("2026-12-01");
  const t = await b.run();
  b.at("2027-02-09");
  assert.equal((await b.says(t, { answer: "confirm", fill: { delivery_date: "2027-02-20" } })).outcome, "done");
  assert.deepEqual([b.order().ordered_on, b.order().note], ["2027-02-09", "ana: no note"]);
  await b.end();
});

test("a yes that cannot stand is sent back with the reason, and what the person gave is kept", async () => {
  const b = business();
  b.at("2026-12-01");
  let t = await b.run();
  // The day was fine when the question was put, and has passed by the time of the answer.
  b.at("2026-12-20");
  t = await b.says(t, { answer: "confirm", fill: { delivery_date: "2026-12-10" } });
  assert.match(question(t), /expected 2026-12-10\npo-1 was sent back: it cannot be expected on 2026-12-10, which has passed\n/);
  // The door refuses the lines, and the day given with them stays.
  t = await b.says(t, { answer: "confirm", fill: { delivery_date: "2026-12-30", lines: "ten boxes" } });
  assert.match(question(t), /was sent back: [^]*lines/);
  t = await b.says(t, { answer: "confirm", fill: { lines: order.lines, note: "ring first", supplier: "sup-2" } });
  assert.equal(t.outcome, "waiting", "a field the question does not take is never dropped unsaid");
  assert.match(question(t), /this question takes only delivery_date, lines, note, so supplier could not be taken/);
  t = await b.says(t, { answer: "confirm" });
  assert.equal(t.outcome, "done", t.why);
  assert.deepEqual([b.order().delivery_date, b.order().note, b.order().supplier], ["2026-12-30", "ana: ring first", "sup-1"]);
  await b.end();
});

test("a yes covers only what the person was shown: a record changed since is asked about again, and one that is over is not", async () => {
  const b = business();
  b.at("2026-12-01");
  let t = await b.run();
  writeFileSync(b.draft(), JSON.stringify({ ...order, lines: [{ item: "Box", quantity: 900, unit_price: 2 }] }));
  t = await b.says(t, { answer: "confirm", fill: { delivery_date: "2026-12-30" } });
  assert.match(question(t), /was sent back: the record changed after it was asked about/);
  writeFileSync(b.draft(), JSON.stringify({ ...order, status: "cancelled" }));
  t = await b.says(t, { answer: "confirm" });
  assert.ok(t.lines.some((l) => /no longer waits for this answer/.test(l.note)), question(t));
  await b.end();
});

test("a question settled elsewhere is asked of nobody, and the run goes on", async () => {
  const b = business();
  await b.run();
  const same = await b.run();
  assert.equal(same.waitsOn, "confirm/4.2.4.1.N2/1", "nothing changed, so it is the same question");
  b.accept({ ...order, delivery_date: "2027-02-20", ordered_on: "2027-02-01", status: "approved" });
  const t = await b.run();
  assert.equal(t.outcome, "done", t.why); assert.match(t.lines.map((l) => l.note).join("\n"), /po-1 no longer waits for an answer/);
  await b.end();
});

test("a question whose record changed is put again as the record is now", async () => {
  const b = business();
  const first = await b.run();
  b.accept({ ...order, delivery_date: "2027-02-21" });
  const t = await b.run();
  assert.equal(t.waitsOn, "confirm/4.2.4.1.N2/2"); assert.match(question(t), /expected 2027-02-21/);
  await assert.rejects(b.says(first, { answer: "confirm" }), /waits on confirm\/4\.2\.4\.1\.N2\/2/);
  await b.end();
});

test("a condition on a yes is sent back, never dropped", async () => {
  const b = business();
  const t = await b.says(await b.run(), { answer: "confirm", why: "but only if it is cheap", fill: { delivery_date: "2027-02-20" } });
  assert.match(question(t), /sent back: .*but only if it is cheap/); assert.equal(b.draftOf().status, "draft");
  await b.end();
});

const runFile = (dir: string): string => { const d = join(dir, ".naive/durable-runs"), f = readdirSync(d).find((x) => x.endsWith(".json")); assert.ok(f, "the run is open"); return join(d, f); };

test("an answer no question can read is refused and the question stands, and yes and no are read as the question means them", async () => {
  const b = business();
  b.at("2026-12-01");
  const t = await b.run();
  for (const said of [{ answer: "sure" }, { answer: 1 }, {}, { answer: "confirm", fill: "tomorrow" }]) await assert.rejects(b.says(t, said as unknown as Said), /cannot be read, so it is not taken and the question stands/);
  assert.equal((await b.run()).waitsOn, t.waitsOn);
  assert.equal((await b.says(t, { answer: "Yes", fill: { delivery_date: "2026-12-20" } } as unknown as Said)).outcome, "done");
  await b.end();
});

test("a run that kept an unreadable answer before that was refused asks its question again", async () => {
  const b = business();
  b.at("2026-12-01");
  const t = await b.run(), f = runFile(b.dir), kept = JSON.parse(readFileSync(f, "utf8")) as object;
  writeFileSync(f, JSON.stringify({ ...kept, waits: null, answer: { run: t.run, wait: t.waitsOn, by: "ana", answer: "sure" } }));
  assert.equal((await b.run()).waitsOn, t.waitsOn);
  assert.equal((await b.says(t, { answer: "confirm", fill: { delivery_date: "2026-12-20" } })).outcome, "done");
  await b.end();
});

test("a person ends a run that an older version of the program started, and the next run asks again", async () => {
  const b = business();
  b.at("2026-12-01");
  const t = await b.run(), f = runFile(b.dir);
  writeFileSync(f, JSON.stringify({ ...(JSON.parse(readFileSync(f, "utf8")) as object), version: "older" }));
  const refused = await b.says(t, { answer: "confirm" });
  assert.equal(refused.outcome, "waiting"); assert.match(refused.why ?? "", /Answer end to end it/);
  assert.equal((await b.says(t, { answer: "end" } as unknown as Said)).outcome, "ended");
  const next = await b.run();
  assert.notEqual(next.run, t.run); assert.match(next.waitsOn ?? "", /^confirm\//);
  await b.end();
});

test("an answer that names a record nobody asked about says so, and speaks for the others", async () => {
  const b = business();
  b.at("2026-12-01");
  const yes: Said = { answer: "confirm", fill: { delivery_date: "2026-12-20" } }, t = await b.says(await b.run(), { answer: "confirm", records: { "po-1": yes, "po-l": yes } } as unknown as Said);
  assert.equal(t.outcome, "done"); assert.match(t.lines.map((l) => l.note).join("\n"), /ana also answered for po-l, which is not asked about/);
  await b.end();
});

test("nothing a stranger typed is kept, and a colleague's words are named as theirs", async () => {
  const b = business();
  mkdirSync(dirname(ventureFile(b.dir, "people/people.json")), { recursive: true });
  writeFileSync(ventureFile(b.dir, "people/people.json"), JSON.stringify({ people: [{ id: "ana", name: "Ana", role: "founder" }, { id: "leo", name: "Leo", role: "operations-lead" }] }));
  b.at("2026-12-01");
  let t = await b.run();
  t = await b.says(t, { answer: "confirm", fill: { delivery_date: "2027-01-01", lines: [{ item: "Box", quantity: 900, unit_price: 2 }] }, by: "gemma" });
  assert.match(question(t), /expected on no day yet\npo-1 was sent back: gemma is not a person in people[^]* nothing of it was kept\n/); assert.doesNotMatch(question(t), /gave/);
  t = await b.says(t, { answer: "reject", by: "gemma" });
  assert.match(t.waitsOn ?? "", /^confirm/, "nor does a stranger's no close the question");
  t = await b.says(t, { answer: "confirm", fill: { delivery_date: "2026-12-30", lines: "ten" }, by: "leo" });
  assert.match(question(t), /po-1: leo gave delivery_date, and a yes takes that too/);
  t = await b.says(t, { answer: "confirm" });
  assert.equal(t.outcome, "done", t.why); assert.deepEqual([b.order().delivery_date, b.order().lines, b.order().note], ["2026-12-30", order.lines, "ana: no note"]);
  await b.end();
});

test("a card number in a no is written nowhere", () => {
  const wait = "confirm/4.2.4.1.N2/0", pasted = "no, use 4242 4242 4242 4242";
  const a = answerOf({ run: "r", wait, by: "ana", answer: "reject", why: pasted, records: { "po-1": { answer: "reject", why: pasted } } });
  assert.deepEqual(a, { run: "r", wait, by: "ana", answer: "reject", why: "no, use [card number left out]", records: { "po-1": { answer: "reject", why: "no, use [card number left out]" } } });
});
