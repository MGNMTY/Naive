// Who has units of a product under recall, and what a person found when they checked on them (APQC 6.4.5). Code keeps one
// record for each customer who bought the product, counted from their orders. How they were told, what they answered,
// what was done and how it was checked is only ever what a person said. Each test runs the program for real.
//   node packages/naive/src/functions/customer-service/6.4-manage-product-recalls-and-regulatory-audits/6.4.5-monitor-and-audit-recall-effectiveness/recall-holders-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { RecallHolder } from "../../../../records/types/recall-holder.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { recall, sale } from "../../silent-activities/given.ts";
import { TODAY, type Value } from "../../silent-activities/shape.ts";
import { onBusiness, type Ran, type TestBusiness } from "../../business-for-tests.ts";
import { program } from "./program.ts";

const line = (product: string | null, quantity: number, id = "one"): Value => ({ id, description: "Test line", ...(product === null ? {} : { product }), quantity });
const order = (id: string, customer: string | null, quantity: number, more: Value = {}): Value =>
  ({ id, ...(customer === null ? {} : { customer }), issue_date: "2026-05-01", status: "issued", lines: [line("test-product", quantity)], ...more });
const found = { told: [{ on: "2026-11-20", by: "phone", reached: true }], answer: { what: "will-return", on: "2026-11-20", words: "Test words" }, done: [{ what: "returned", count: 1, on: "2026-11-27", shown_by: "Test receipt" }], checked: [{ how: "Test call", by: "test-person", on: "2026-11-28", units_left: 1, verdict: "effective" }] };
const check = { checked: found.checked };
const yes = (fill: Value) => ({ answer: "confirm", fill }) as const;

/** The one record of a customer. A second one for the same customer fails the test. */
const holderOf = (b: TestBusiness, customer: string): Value => {
  const mine = b.records(RecallHolder).filter((r) => JSON.stringify(r["holder"]).includes(`"${customer}"`)), [one] = mine;
  assert.equal(mine.length, 1, `${customer} has one record`);
  assert.ok(one);
  return one;
};
const idOf = (b: TestBusiness, customer: string): string => String(holderOf(b, customer)["id"]);
/** What code may say of a holder by itself, and nothing more. */
const facts = (customer: string, count: number, of = "test-recall"): Value => ({ status: "open", recall: of, holder: { kind: "buyer", customer }, units: { count } });
const bare = (r: Value): Value => Object.fromEntries(Object.entries(r).filter(([k]) => k !== "id"));

/** Everything the loop would run: the business's own run, and then one for each holder. Answers each run by what it was for. */
const runs = async (b: TestBusiness): Promise<ReadonlyMap<string, Ran>> => {
  const out = new Map([["", await b.run()]]);
  for (const r of b.records(RecallHolder)) out.set(String(r["id"]), await b.run(String(r["id"])));
  return out;
};
const outcomes = (all: ReadonlyMap<string, Ran>): readonly string[] => [...new Set([...all.values()].map((r) => r.trace.outcome))];
const asked = (all: ReadonlyMap<string, Ran>): readonly string[] => [...all.values()].flatMap((r) => [...r.asks.keys()]).toSorted();
const of = (all: ReadonlyMap<string, Ran>, id: string): Ran => { const r = all.get(id); assert.ok(r); return r; };
const on = (records: readonly Value[], t: (_b: TestBusiness) => Promise<void>, over: Value = recall) => () => onBusiness(program, TODAY, async (b) => {
  b.put(Recall, over);
  for (const r of records) b.put(SalesOrder, r);
  await t(b);
});

test("each customer who bought the recalled product gets one record, counted from their orders, and a person is asked about each", on([order("a", "ana", 2), order("b", "ben", 1)], async (b) => {
  const all = await runs(b), ana = idOf(b, "ana");
  assert.deepEqual([bare(holderOf(b, "ana")), bare(holderOf(b, "ben"))], [facts("ana", 2), facts("ben", 1)]);
  assert.deepEqual(asked(all), [ana, idOf(b, "ben")].toSorted());
  assert.match(of(all, ana).asks.get(ana) ?? "", /ana.*\b2\b.*test-product.*Test hazard/s);
}));

test("two orders of one customer are one holder, and a voided order and another product count for nothing", on([
  order("a", "ana", 2), order("b", "ana", 3, { status: "settled", lines: [line("test-product", 1), line("test-product", 2, "two"), line("other-product", 9, "three"), line(null, 9, "four")] }),
  order("c", "ana", 7, { status: "void" }), order("d", "ben", 4, { status: "void" }), order("e", "cleo", 1, { lines: [line("other-product", 1)] }),
], async (b) => {
  const all = await runs(b);
  assert.deepEqual(b.records(RecallHolder).map(bare), [facts("ana", 5)]);
  assert.deepEqual(asked(all), [idOf(b, "ana")]);
}));

test("while no person answers nothing is made up, however often it runs", on([sale], async (b) => {
  await runs(b);
  const all = await runs(b);
  assert.deepEqual(b.records(RecallHolder).map(bare), [facts("test-customer", 1)]);
  assert.equal(of(all, idOf(b, "test-customer")).trace.outcome, "waiting");
}));

test("what a person says is written as they said it, and the run is then done", on([order("a", "ana", 2)], async (b) => {
  const all = await runs(b), id = idOf(b, "ana"), r = await b.say(of(all, id), yes(found));
  assert.deepEqual(holderOf(b, "ana"), { id, ...facts("ana", 2), ...found });
  assert.equal(r.trace.outcome, "done");
}));

test("what a person leaves out stays out", on([order("a", "ana", 2)], async (b) => {
  const all = await runs(b), id = idOf(b, "ana"), r = await b.say(of(all, id), yes(check));
  assert.deepEqual(holderOf(b, "ana"), { id, ...facts("ana", 2), ...check });
  assert.equal(r.trace.outcome, "done");
}));

test("a yes that names no check writes nothing, and what it said is kept while the check is asked for", on([order("a", "ana", 2)], async (b) => {
  const all = await runs(b), id = idOf(b, "ana");
  let r = await b.say(of(all, id), { answer: "confirm" });
  r = await b.say(r, yes({ told: found.told, checked: [] }));
  assert.deepEqual([bare(holderOf(b, "ana")), [...r.asks.keys()]], [facts("ana", 2), [id]]);
  await b.say(r, yes(check));
  assert.deepEqual(holderOf(b, "ana"), { id, ...facts("ana", 2), told: found.told, ...check });
}));

test("a customer nobody answers for holds up neither another customer nor a new one", on([order("a", "ana", 2), order("b", "ben", 1)], async (b) => {
  const all = await runs(b), r = await b.say(of(all, idOf(b, "ana")), yes(found));
  b.put(SalesOrder, order("c", "cleo", 4));
  const again = await runs(b);
  assert.deepEqual([r.trace.outcome, holderOf(b, "ana")["checked"], bare(holderOf(b, "ben")), bare(holderOf(b, "cleo"))], ["done", found.checked, facts("ben", 1), facts("cleo", 4)]);
  assert.deepEqual(asked(again), [idOf(b, "ben"), idOf(b, "cleo")].toSorted());
}));

test("a no writes nothing, and the run does not say it is done", on([order("a", "ana", 2)], async (b) => {
  const all = await runs(b), r = await b.say(of(all, idOf(b, "ana")), { answer: "reject" });
  assert.deepEqual(bare(holderOf(b, "ana")), facts("ana", 2));
  assert.notEqual(r.trace.outcome, "done");
}));

test("a second run asks nobody twice and writes nothing", on([order("a", "ana", 2), order("b", "ben", 1)], async (b) => {
  const all = await runs(b);
  for (const customer of ["ana", "ben"]) await b.say(of(all, idOf(b, customer)), yes(found));
  const before = b.records(RecallHolder), again = await runs(b);
  assert.deepEqual([outcomes(again), asked(again), b.records(RecallHolder)], [["done"], [], before]);
}));

test("an order added after the check is counted, and what the person said stays without asking again", on([order("a", "ana", 2)], async (b) => {
  const all = await runs(b), id = idOf(b, "ana");
  await b.say(of(all, id), yes(found));
  b.put(SalesOrder, order("b", "ana", 1));
  const again = await runs(b);
  assert.deepEqual(holderOf(b, "ana"), { id, ...facts("ana", 3), ...found });
  assert.deepEqual([outcomes(again), asked(again)], [["done"], []]);
}));

test("an order added while the question stands is shown in it, and is counted when the person answers", on([order("a", "ana", 2)], async (b) => {
  await runs(b);
  b.put(SalesOrder, order("b", "ana", 1));
  const id = idOf(b, "ana"), now = of(await runs(b), id);
  assert.match(now.asks.get(id) ?? "", /\b3\b/);
  const r = await b.say(now, yes(found));
  assert.deepEqual([holderOf(b, "ana"), r.trace.outcome], [{ id, ...facts("ana", 3), ...found }, "done"]);
}));

test("a customer whose only order is voided while the question stands has no units, and nobody is asked any more", on([order("a", "ana", 2)], async (b) => {
  await runs(b);
  b.put(SalesOrder, order("a", "ana", 2, { status: "void" }));
  const again = await runs(b);
  assert.deepEqual([bare(holderOf(b, "ana")), outcomes(again), asked(again)], [facts("ana", 0), ["done"], []]);
}));

for (const status of ["open", "resolved", "closed", "withdrawn"]) test(`a recall that is ${status} and not in progress asks nobody and writes nothing`, on([order("a", "ana", 2)], async (b) => {
  const all = await runs(b);
  assert.deepEqual([outcomes(all), asked(all), b.records(RecallHolder)], [["done"], [], []]);
}, { ...recall, status }));

test("once the recall is over a holder nobody checked is not asked about any more", on([order("a", "ana", 2)], async (b) => {
  await runs(b);
  b.put(Recall, { ...recall, status: "closed" });
  const again = await runs(b);
  assert.deepEqual([outcomes(again), asked(again), bare(holderOf(b, "ana"))], [["done"], [], facts("ana", 2)]);
}));

test("a business with orders and no recall is asked nothing", () => onBusiness(program, TODAY, async (b) => {
  b.put(SalesOrder, sale);
  const all = await runs(b);
  assert.deepEqual([outcomes(all), asked(all), b.records(RecallHolder)], [["done"], [], []]);
}));

test("two recalls each keep their own holders", on([order("a", "ana", 2), order("b", "ana", 5, { lines: [line("other-product", 5)] })], async (b) => {
  b.put(Recall, { ...recall, id: "other-recall", product: "other-product" });
  const all = await runs(b);
  assert.deepEqual(b.records(RecallHolder).map(bare).toSorted((x, y) => String(x["recall"]).localeCompare(String(y["recall"]))), [facts("ana", 5, "other-recall"), facts("ana", 2)]);
  assert.equal(asked(all).length, 2);
}));

test("a holder a person wrote down is asked about too, keeps its number, and is not written a second time", on([order("a", "ana", 2)], async (b) => {
  b.put(RecallHolder, { id: "shop", status: "open", recall: "test-recall", holder: { kind: "shop", organization: "Test shop" }, units: { count: 8 } });
  b.put(RecallHolder, { id: "by-hand", status: "open", recall: "test-recall", holder: { kind: "wholesaler", customer: "ana" }, units: { count: 6 } });
  const all = await runs(b);
  assert.deepEqual(asked(all), ["by-hand", "shop"]);
  assert.deepEqual(b.records(RecallHolder).map((x) => x["units"]), [{ count: 6 }, { count: 8 }]);
}));

test("an order that names no customer is said, so nobody takes the recall for complete", on([order("a", "ana", 2), order("nameless", null, 3)], async (b) => {
  const all = await runs(b);
  assert.deepEqual(b.records(RecallHolder).map(bare), [facts("ana", 2)]);
  assert.match(JSON.stringify(of(all, "").trace.lowered), /nameless/);
}));
