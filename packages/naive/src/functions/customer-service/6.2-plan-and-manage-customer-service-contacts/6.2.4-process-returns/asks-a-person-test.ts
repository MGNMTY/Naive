// A return from the day a customer asks to where its last unit ended up (APQC 6.2.4), each step run for real: what code
// writes by itself, what only a person says, and what happens when a record changes or nobody answers in between.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.4-process-returns/asks-a-person-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { onBusiness, type Ran, type TestBusiness } from "../../business-for-tests.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { program } from "./program.ts";

const line = (id: string, quantity: number, product?: string): Value => ({ id, description: "Test line", quantity, ...(product ? { product } : {}) });
const order = (id: string, lines: readonly Value[], more: Value = {}): Value => ({ id, customer: "ana", issue_date: "2026-08-01", status: "settled", lines, ...more });
const asksBack = (id: string, more: Value = {}): Value => ({ id, opened: "2026-08-10T09:00:00Z", channel: "email", kind: "request", customer: "ana", product: "mug", order: "o1", summary: "It leaks", reason: "return", status: "open", ...more });
const mugs = order("o1", [line("a", 2, "mug")]);
const approvedReturn = (id: string, quantity: number, more: Value = {}): Value => ({ id, status: "approved", customer: "ana", reason: "It leaks", lines: [{ item: "mug", quantity }], resolution: "refund", ...more });
const refund = { resolution: "refund", amount: { value: 12, currency: "EUR" } };
const yes = (fill: Value) => ({ answer: "confirm", fill }) as const, no = { answer: "reject" } as const;

const on = (t: (_b: TestBusiness) => Promise<void>) => () => onBusiness(program, "2026-08-20", t);
const one = (b: TestBusiness, type: typeof ReturnAuthorisation | typeof ReturnedItem, id: string): Value => { const r = b.records(type).find((x) => x["id"] === id); assert.ok(r, `${id} is there`); return r; };
const asked = (r: Ran): readonly string[] => [...r.asks.keys()].toSorted();
const units = (b: TestBusiness): readonly unknown[] => b.records(ReturnedItem).map((u) => u["id"]);

test("a return goes from the customer's words to where its last unit ended up", on(async (b) => {
  b.put(SupportCase, asksBack("c1")); b.put(SalesOrder, mugs);
  let r = await b.run();
  assert.deepEqual(asked(r), ["return-c1"]);
  r = await b.say(r, yes(refund), "return-c1");
  assert.deepEqual([one(b, ReturnAuthorisation, "return-c1")["status"], units(b), asked(r)], ["approved", ["return-c1-mug-1", "return-c1-mug-2"], ["return-c1-mug-1", "return-c1-mug-2"]]);
  r = await b.say(r, yes({ received_on: "2026-08-15", serial: "S1" }), "return-c1-mug-1");
  assert.equal(one(b, ReturnAuthorisation, "return-c1")["received"], undefined);
  // The second unit has not come, and a no goes on with the first.
  r = await b.say(r, no, "return-c1-mug-2");
  assert.deepEqual(asked(r), ["return-c1-mug-1"]);
  r = await b.say(r, yes({ ended: { where: "scrapped", on: "2026-08-16" } }), "return-c1-mug-1");
  assert.deepEqual([r.trace.outcome, r.trace.grade], ["done", "lower"]);
  assert.match((r.trace.lowered ?? []).join(), /return-c1-mug-2 has not arrived/);
  r = await b.run();
  assert.deepEqual(asked(r), ["return-c1-mug-2"]);
  r = await b.say(r, yes({ received_on: "2026-08-18" }), "return-c1-mug-2");
  const back = one(b, ReturnAuthorisation, "return-c1");
  assert.deepEqual([back["received"], back["reason_code"]], ["2026-08-18", "return"]);
  r = await b.say(r, yes({ ended: { where: "stock", on: "2026-08-19" } }), "return-c1-mug-2");
  assert.deepEqual([r.trace.outcome, r.trace.grade, b.records(ReturnedItem).map((u) => u["status"])], ["done", "full", ["resolved", "resolved"]]);
  const before = [b.records(ReturnAuthorisation), b.records(ReturnedItem)], again = await b.run();
  assert.deepEqual([asked(again), b.records(ReturnAuthorisation), b.records(ReturnedItem)], [[], ...before]);
}));

test("a case that names no product sends back every product on its order, and a line that names none is left out", on(async (b) => {
  b.put(SupportCase, asksBack("c1", { product: undefined })); b.put(SalesOrder, order("o1", [line("a", 1, "mug"), line("b", 1), line("c", 2, "lid"), line("d", 1, "mug")]));
  await b.run();
  assert.deepEqual(one(b, ReturnAuthorisation, "return-c1")["lines"], [{ item: "mug", quantity: 2 }, { item: "lid", quantity: 2 }]);
}));

test("a person who says that less comes back gets a record for that and no more", on(async (b) => {
  b.put(SupportCase, asksBack("c1")); b.put(SalesOrder, mugs);
  let r = await b.run();
  for (const [lines, why] of [[[{ item: "mug", quantity: 3 }], /3 units of mug, and order o1 holds 2/], [[{ item: "lid", quantity: 1 }], /1 unit of lid, and order o1 holds 0/]] as const) {
    r = await b.say(r, yes({ ...refund, lines }), "return-c1");
    assert.match(JSON.stringify(r.trace.lines), why);
  }
  r = await b.say(r, yes({ ...refund, lines: [{ item: "mug", quantity: 1 }], valid_until: "2026-08-19" }), "return-c1");
  assert.match(JSON.stringify(r.trace.lines), /2026-08-19, and that day has passed/);
  assert.equal(one(b, ReturnAuthorisation, "return-c1")["status"], "draft");
  await b.say(r, yes({ ...refund, lines: [{ item: "mug", quantity: 1 }], valid_until: "2026-09-30" }), "return-c1");
  assert.deepEqual(units(b), ["return-c1-mug-1"]);
}));

test("a case and an order that change while the question stands change the draft, and the question says so", on(async (b) => {
  b.put(SupportCase, asksBack("c1")); b.put(SalesOrder, mugs);
  await b.run();
  b.put(SupportCase, asksBack("c1", { order: "o2", summary: "Too small" })); b.put(SalesOrder, order("o2", [line("a", 5, "mug")]));
  const r = await b.run(), back = one(b, ReturnAuthorisation, "return-c1");
  assert.deepEqual([back["order"], back["reason"], back["lines"], back["status"]], ["o2", "Too small", [{ item: "mug", quantity: 5 }], "draft"]);
  assert.match(r.asks.get("return-c1") ?? "", /5 units of mug from order o2.*Too small/s);
}));

test("a return nobody approves holds up neither the units of another nor a new one", on(async (b) => {
  b.put(SupportCase, asksBack("c1")); b.put(SalesOrder, mugs); b.put(ReturnAuthorisation, approvedReturn("r9", 1));
  let r = await b.run();
  assert.deepEqual(asked(r), ["return-c1"]);
  r = await b.say(r, no, "return-c1");
  assert.deepEqual([asked(r), one(b, ReturnAuthorisation, "return-c1")["status"]], [["r9-mug-1"], "draft"]);
  // The unit never comes and nobody answers. A second customer asks, and is not kept waiting.
  b.put(SupportCase, asksBack("c2", { customer: "ben", order: "o2" })); b.put(SalesOrder, order("o2", [line("a", 1, "mug")], { customer: "ben" }));
  await b.run();
  r = await b.run();
  assert.deepEqual(asked(r), ["return-c1", "return-c2"]);
}));

test("records a person wrote by hand count: a draft is asked about as it stands, and a unit is not written twice", on(async (b) => {
  b.put(ReturnAuthorisation, { id: "by-hand", status: "draft", customer: "ben", reason: "Test words", lines: [{ item: "mug", quantity: 1 }] });
  b.put(ReturnAuthorisation, approvedReturn("r9", 2)); b.put(ReturnedItem, { id: "first-one", status: "open", item: "mug", return: "r9", received_on: "2026-08-12", serial: "S1" });
  let r = await b.run();
  assert.deepEqual([asked(r), units(b)], [["by-hand"], ["first-one"]]);
  r = await b.say(r, yes({ resolution: "replace" }), "by-hand");
  assert.deepEqual([units(b), asked(r)], [["by-hand-mug-1", "first-one", "r9-mug-1"], ["by-hand-mug-1", "r9-mug-1"]]);
  r = await b.say(r, yes({ received_on: "2026-08-13", serial: "S1" }), "r9-mug-1");
  assert.match(JSON.stringify(r.trace.lines), /serial S1 is already on first-one/);
  r = await b.say(r, yes({ received_on: "2026-08-13", serial: "S2" }), "r9-mug-1");
  assert.equal(one(b, ReturnAuthorisation, "r9")["received"], "2026-08-13");
  r = await b.say(r, no, "by-hand-mug-1");
  await b.say(r, yes({ ended: { where: "supplier", on: "2026-08-14" } }), "first-one");
  assert.equal(one(b, ReturnedItem, "first-one")["status"], "resolved");
}));

test("a unit a person withdrew is not waited for and not written again", on(async (b) => {
  b.put(ReturnAuthorisation, approvedReturn("r9", 2)); b.put(ReturnedItem, { id: "r9-mug-1", status: "withdrawn", item: "mug", return: "r9" });
  const r = await b.run();
  assert.deepEqual(asked(r), ["r9-mug-2"]);
  await b.say(r, yes({ received_on: "2026-08-13" }), "r9-mug-2");
  assert.deepEqual([units(b), one(b, ReturnAuthorisation, "r9")["received"]], [["r9-mug-1", "r9-mug-2"], "2026-08-13"]);
}));

test("a case whose order is not there is waited for by name, a finished case asks for nothing, and an answered one is not asked again", on(async (b) => {
  b.put(SupportCase, asksBack("c1")); b.put(SupportCase, asksBack("c2", { status: "resolved", order: "o2" })); b.put(SalesOrder, order("o2", [line("a", 1, "mug")]));
  const r = await b.run();
  assert.match(r.trace.why, /order o1, which case c1 names, is not there/);
  assert.deepEqual(b.records(ReturnAuthorisation), []);
  b.put(ReturnAuthorisation, { ...approvedReturn("turned-down", 1), status: "rejected", case: "c1" }); b.put(SalesOrder, mugs);
  assert.deepEqual([asked(await b.run()), b.records(ReturnAuthorisation).length], [[], 1]);
}));
