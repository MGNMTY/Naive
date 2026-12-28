// A write the door holds as a draft (../gate-drafts.ts), in a program run through the real router. A purchase order
// spends money, so an agent's order waits in _drafts/. What must hold: the person's step of the same activity asks about
// it, a second run drafts it no second time, another task of the run sees it marked as held and no check counts it before a
// person says yes, the yes makes it live and clears the draft, and a no ends the draft. What a run builds on such a draft is
// in ./held-chain-test.ts. A yes the door only holds confirms nothing, and a broken draft or record stops the
// run by its file's name.
//   node packages/naive/src/engine/program/held-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { theRouter, useRouter } from "../../core/effect/router-port.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { draftFile } from "../gate-drafts.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, has, met, process, task, type Facts } from "./program.ts";
import { programLayer, runProgram, type WaitAnswer } from "./run.ts";

// The router is reached by path, as door-migration-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const ORDERS = placeOf(PurchaseOrder);
const order = { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" };
/** This business holds every order for a person, by a rule of its own. A program would otherwise keep its own draft of one live (EE-531). */
const HOLDS = { gate: { rules: [{ id: "all-orders", routes: [`${ORDERS}/**`], actors: ["agent"], then: "draft", why: "Ana reads every order" }] } };
/** The orders each task after the draft saw, live or held. A resumed run works its code out again from the same reads, so each is kept once. */
const seen = new Map<string, readonly string[]>();
const look = (who: string) => (f: Facts) => { seen.set(who, (f.records.get(ORDERS) ?? []).map((r) => (r.held ? "held" : "live"))); return []; };
const program = process({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: {
    "4.2.4.1": activity({ title: "Order", entry: has(placeOf(Supplier)), exit: every(ORDERS, "is approved", (r) => (r.value.status === "approved" ? null : "not approved")), tasks: {
      "4.2.4.1.N1": task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [], compute: () => [{ id: order.id, value: order }] }),
      "4.2.4.1.N2": task.code.compute({ title: "Look at the orders", act: create(Request), reads: [], mayRead: [PurchaseOrder], compute: look("beside") }),
      "4.2.4.1.N3": task.person({ title: "Approve the spend", act: modify(PurchaseOrder, ["status"]), reads: [PurchaseOrder], asks: { id: "spend", text: "Place this order?" }, confirm: { status: "approved" } }),
    } }),
    "4.2.4.2": activity({ title: "After", entry: met("4.2.4.1"), exit: every(ORDERS, "exists", () => null), tasks: {
      "4.2.4.2.N1": task.code.compute({ title: "Look again", act: create(Request), reads: [], mayRead: [PurchaseOrder], compute: look("after") }),
    } }),
  },
});

const business = (runs = program, config: unknown = HOLDS) => {
  seen.clear();
  const dir = mkdtempSync(join(tmpdir(), "naive-held-"));
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), typeof v === "string" ? v : JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(`${placeOf(Supplier)}/sup-1.json`, { id: "sup-1", name: "Boxes Ltd", status: "approved" });
  put("naive.config.json", config);
  const rt = ManagedRuntime.make(programLayer(runs, dir, {}, layerMemory));
  return {
    put,
    run: (answer?: WaitAnswer) => rt.runPromise(runProgram(runs, dir, answer ? { answer } : {})),
    drafts: () => (existsSync(join(dir, "_drafts")) ? readdirSync(join(dir, "_drafts")).filter((f) => f.endsWith(".draft")) : []),
    live: () => (existsSync(join(dir, ORDERS, "po-1.json")) ? JSON.parse(readFileSync(join(dir, ORDERS, "po-1.json"), "utf8")) as Record<string, unknown> : null),
    end: () => rt.dispose(),
  };
};

test("a person is asked about an order the door held, and their yes makes it live and clears the draft", async () => {
  const b = business();
  try {
    const waiting = await b.run();
    assert.equal(waiting.outcome, "waiting", JSON.stringify(waiting.lines));
    assert.ok(waiting.lines.some((l) => l.wait && l.note.includes("po-1")), JSON.stringify(waiting.lines));
    assert.equal(b.drafts().length, 1);
    assert.equal(b.live(), null);
    assert.deepEqual([...seen], [["beside", ["held"]]], "the run's own task sees the order, and that it is held");
    const done = await b.run({ run: waiting.run!, wait: String(waiting.waitsOn), answer: "confirm", by: "ana" });
    assert.equal(done.outcome, "done", JSON.stringify(done.lines));
    assert.equal(b.live()?.status, "approved");
    assert.deepEqual(b.drafts(), []);
    assert.deepEqual([...seen], [["beside", ["held"]], ["after", ["live"]]], "the next activity sees the order once it is live");
  } finally { await b.end(); }
});

test("a person's no ends the draft, and nothing after it runs", async () => {
  const b = business();
  try {
    const waiting = await b.run();
    const after = await b.run({ run: waiting.run!, wait: String(waiting.waitsOn), answer: "reject", by: "ana" });
    assert.notEqual(after.outcome, "done");
    assert.equal(b.live(), null);
    assert.deepEqual(b.drafts(), []);
    assert.ok(after.lines.some((l) => l.after === "taken back" && /ana said no/.test(l.note)), JSON.stringify(after.lines));
    assert.deepEqual([...seen], [["beside", ["held"]]]);
  } finally { await b.end(); }
});

test("a person's yes that the door only holds is not taken as confirmed, and the draft stays", async () => {
  const b = business(), door = theRouter()!;
  try {
    const waiting = await b.run();
    // A source whose writes open a pull request answers a person this way too: taken, and not live until it is merged.
    useRouter((ask) => ask.actor === "person" ? Effect.succeed({ ok: true, result: { draft: true } }) : door(ask));
    const after = await b.run({ run: waiting.run!, wait: String(waiting.waitsOn), answer: "confirm", by: "ana" });
    assert.notEqual(after.outcome, "done");
    const line = after.lines.find((l) => l.task === "4.2.4.1.N3" && l.op === "write");
    assert.match(String(line?.note), /held as a draft/);
    assert.equal(line?.after, line?.before);
    assert.equal(b.drafts().length, 1);
    assert.deepEqual([...seen], [["beside", ["held"]]], "nothing after it runs");
  } finally { useRouter(door); await b.end(); }
});

test("a record or a held draft that cannot be read stops the run by its name", async () => {
  const b = business();
  try {
    b.put(`${placeOf(Supplier)}/sup-2.json`, "{ half a rec");
    await assert.rejects(b.run(), /supplier\/sup-2 cannot be read/);
    b.put(`${placeOf(Supplier)}/sup-2.json`, { id: "sup-2", name: "Lids Ltd", status: "approved" });
    assert.equal((await b.run()).outcome, "waiting", "once it is mended the next run goes on");
  } finally { await b.end(); }
  const c = business();
  try {
    c.put(draftFile(String(PurchaseOrder.paths[0]).replace("instance/**/", "").replace("*", "po-9")), "{ half a rec");
    await assert.rejects(c.run(), /po-9/);
  } finally { await c.end(); }
});

/** An order the business has, whose note code changes in a draft, and a person's yes to it. */
const noting = (confirm: Readonly<Record<string, unknown>>) => process({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: { "4.2.4.1": activity({ title: "Note it", entry: has(ORDERS), exit: every(ORDERS, "has the new note", (r) => (r.value["note"] === "new" ? null : "still old")), tasks: {
    "4.2.4.1.N1": task.code.compute({ title: "Draft the change", act: modify(PurchaseOrder, ["note"]), reads: [PurchaseOrder], compute: (f) => (f.records.get(ORDERS) ?? []).filter((r) => r.value["note"] !== "new").map((r) => ({ id: r.id, value: { ...r.value, note: "new" } })) }),
    "4.2.4.1.N2": task.person({ title: "Approve it", act: modify(PurchaseOrder, ["status"]), reads: [PurchaseOrder], asks: { id: "ok", text: "Change it?" }, confirm, only: (r) => r.value["note"] === "new" }),
  } }) },
});
const live = { ...order, status: "approved", note: "old" };

test("with no rule of the business, Naive's own order is kept as a draft and a person still approves it", async () => {
  const b = business(program, {});
  try {
    const t = await b.run();
    assert.equal(t.outcome, "waiting", JSON.stringify(t.lines));
    assert.deepEqual([b.live()?.status, b.drafts(), seen.get("beside")], ["draft", [], ["live"]]);
    const done = await b.run({ run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "ana" });
    assert.equal(done.outcome, "done", JSON.stringify(done.lines));
    assert.equal(b.live()?.status, "approved");
  } finally { await b.end(); }
});

test("a yes to a held change of a live order writes the change, with the fields the draft changed", async () => {
  const b = business(noting({ status: "sent" }));
  try {
    b.put(`${ORDERS}/po-1.json`, live);
    const t = await b.run();
    assert.equal(b.live()?.note, "old");
    const done = await b.run({ run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "ana" });
    assert.equal(done.outcome, "done", JSON.stringify(done.lines));
    assert.deepEqual([b.live()?.note, b.live()?.status, b.drafts()], ["new", "sent", []]);
  } finally { await b.end(); }
});

test("a yes that adds nothing to the draft still makes it live", async () => {
  const b = business(noting({ note: "new" }));
  try {
    b.put(`${ORDERS}/po-1.json`, live);
    const t = await b.run(), done = await b.run({ run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "ana" });
    assert.equal(done.outcome, "done", JSON.stringify(done.lines));
    assert.deepEqual([b.live()?.note, b.live()?.status, b.drafts()], ["new", "approved", []]);
  } finally { await b.end(); }
});

test("a yes to a draft whose live order changed since writes nothing over the newer order, and says why", async () => {
  const b = business(noting({ status: "sent" }));
  try {
    b.put(`${ORDERS}/po-1.json`, live);
    const t = await b.run(), newer = { ...live, payment_terms: "30 days" };
    b.put(`${ORDERS}/po-1.json`, newer);
    const after = await b.run({ run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "ana" });
    assert.equal(after.outcome, "waiting");
    assert.deepEqual(b.live(), newer);
    assert.match(after.lines.findLast((l) => l.wait === after.waitsOn)?.note ?? "", /changed after this draft was written/);
  } finally { await b.end(); }
});

test("a no that keeps the draft writes nothing live, and the draft is asked about again only once it is rewritten", async () => {
  const notes = (f: Facts) => (f.records.get(ORDERS) ?? []).filter((r) => r.value["note"] === "old" || String(r.value["note"]).startsWith("no: "));
  const noted = process({ id: "4.2.4", level: 3 }, {
    maxTries: 2,
    activities: { "4.2.4.1": activity({ title: "Note it", entry: has(ORDERS), exit: every(ORDERS, "has a new note", (r) => (r.value["note"] === "old" ? "still old" : null)), tasks: {
      "4.2.4.1.N1": task.code.compute({ title: "Write the change", act: modify(PurchaseOrder, ["note"]), reads: [PurchaseOrder], compute: (f) => notes(f).map((r) => ({ id: r.id, value: { ...r.value, note: r.value["note"] === "old" ? "first" : `after ${String(r.value["note"])}` } })) }),
      "4.2.4.1.N2": task.person({ title: "Approve it", act: modify(PurchaseOrder, ["status", "note"]), reads: [PurchaseOrder], asks: { id: "ok", text: "Change it?" }, confirm: { status: "approved" },
        reject: (why) => ({ note: `no: ${why}` }), turnedDown: "keep", only: (r) => r.held !== undefined && !String(r.value["note"]).startsWith("no: "), shows: (r) => String(r.value["note"]) }),
    } }) },
  }), b = business(noted);
  try {
    b.put(`${ORDERS}/po-1.json`, live);
    const t = await b.run();
    const again = await b.run({ run: t.run!, wait: String(t.waitsOn), answer: "reject", by: "ana", why: "too vague" });
    assert.deepEqual([b.live()?.note, b.drafts().length], ["old", 1]);
    assert.match(again.lines.findLast((l) => l.wait === again.waitsOn)?.note ?? "", /po-1: after no: too vague/, JSON.stringify(again.lines));
    // A no that says why is no failed try, so the third is answered like the first. One that says nothing counts.
    const c = business(noted);
    try {
      c.put(`${ORDERS}/po-1.json`, live);
      let u = await c.run();
      for (const why of ["one", "two", "three", "four"]) u = await c.run({ run: u.run!, wait: String(u.waitsOn), answer: "reject", by: "ana", why });
      assert.match(u.lines.findLast((l) => l.wait === u.waitsOn)?.note ?? "", /po-1: after no: four/, String(u.waitsOn));
      u = await c.run({ run: u.run!, wait: String(u.waitsOn), answer: "reject", by: "ana" });
      u = await c.run({ run: u.run!, wait: String(u.waitsOn), answer: "reject", by: "ana" });
      assert.match(String(u.waitsOn), /^end-or-retry/);
    } finally { await c.end(); }
    const done = await b.run({ run: again.run!, wait: String(again.waitsOn), answer: "confirm", by: "ana" });
    assert.equal(done.outcome, "done", JSON.stringify(done.lines));
    assert.deepEqual([b.live()?.note, b.live()?.status, b.drafts()], ["after no: too vague", "approved", []]);
  } finally { await b.end(); }
});
