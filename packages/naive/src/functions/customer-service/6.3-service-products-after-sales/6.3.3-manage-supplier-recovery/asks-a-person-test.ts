// What 6.3.3 asks a person beyond its worked examples (../../asked-activities/asked.ts): claims a person wrote by hand,
// records that change while a question stands, and one walk through the process. Each test runs the program for real.
//   node packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.3-manage-supplier-recovery/asks-a-person-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupplierRecoveryClaim } from "../../../../records/types/supplier-recovery-claim.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";
import { onBusiness, type Ran, type TestBusiness } from "../../business-for-tests.ts";
import { decided, supplier } from "../../silent-activities/given.ts";
import { TODAY, type Value } from "../../silent-activities/shape.ts";
import { program } from "./program.ts";

const kettle: Value = { id: "kettle", opened: "2026-11-20T09:00:00Z", channel: "email", kind: "problem", customer: "ana", product: "kettle-one", summary: "Test summary", reason: "warranty", root_cause: "The lid cracked", status: "open" };
const lids: Value = { ...supplier, id: "lids", name: "Lids Limited" };
const failed: Value = { id: "claim-kettle", case: "kettle", registration: "unit", status: "in-progress", failed_part: { name: "Lid", number: "L-1" } };
const unit: Value = { id: "unit", status: "active", product: "kettle-one", customer: "ana", batch: "B-7", registered_on: "2026-05-02" };
const chose = (of: string, answer: string): Value => decided(`recover-${of}`, "Test question?", answer, [`support/cases/${of}.json`]);
const recovery = (b: TestBusiness, id: string): Value | undefined => b.records(SupplierRecoveryClaim).find((r) => r["id"] === id);
const askedOf = (r: Ran): readonly string[] => [...r.asks.keys()].toSorted();
const yes = (fill: Value) => ({ answer: "confirm", fill }) as const;
const agreed = { what: "They pay half", on: "2026-11-29" };
const on = (t: (_b: TestBusiness) => Promise<void>) => () => onBusiness(program, TODAY, async (b) => { b.put(Supplier, lids); await t(b); });

test("a claim goes on without a warranty claim, and the person gives the goods", on(async (b) => {
  b.put(SupportCase, kettle); b.put(DecisionRecord, chose("kettle", "lids"));
  const r = await b.run();
  assert.match(r.asks.get("recovery-kettle") ?? "", /Lids Limited.*The lid cracked.*no part is written down/s);
  await b.say(r, yes({ asks_for: "new-parts", goods: [{ what: "Lid", count: 3 }] }));
  assert.deepEqual(recovery(b, "recovery-kettle"), { id: "recovery-kettle", supplier: "lids", fault: "The lid cracked", decision: "recover-kettle", asks_for: "new-parts", goods: [{ what: "Lid", count: 3 }] });
}));

test("a unit with no serial number is claimed by its batch, and a warranty claim the customer took back proves nothing", on(async (b) => {
  b.put(SupportCase, kettle); b.put(DecisionRecord, chose("kettle", "lids")); b.put(ProductRegistration, unit); b.put(WarrantyClaim, failed); b.put(WarrantyClaim, { ...failed, id: "taken-back", status: "withdrawn" });
  await b.say(await b.run(), yes({ asks_for: "credit" }));
  assert.deepEqual([recovery(b, "recovery-kettle")?.["goods"], recovery(b, "recovery-kettle")?.["proof"]], [[{ what: "Lid", part_number: "L-1", count: 1, ids: ["B-7"] }], ["claim-kettle"]]);
}));

test("no claim is worked out when a person chose none, and none when somebody wrote one on that decision by hand", on(async (b) => {
  b.put(SupportCase, kettle); b.put(SupportCase, { ...kettle, id: "lamp" }); b.put(DecisionRecord, chose("kettle", "no claim")); b.put(DecisionRecord, chose("lamp", "lids"));
  b.put(SupplierRecoveryClaim, { id: "by-hand", supplier: "lids", fault: "Test fault", asks_for: "repair", decision: "recover-lamp", status: "issued", agreed });
  const r = await b.run();
  assert.deepEqual([askedOf(r), b.records(SupplierRecoveryClaim).length], [[], 1]);
}));

test("a part that is named while the question stands is in the claim, and a yes to the old one is asked again", on(async (b) => {
  b.put(SupportCase, kettle); b.put(DecisionRecord, chose("kettle", "lids"));
  const before = await b.run();
  b.put(WarrantyClaim, failed);
  const again = await b.say(before, yes({ asks_for: "money" }));
  assert.equal(recovery(b, "recovery-kettle"), undefined);
  assert.match(again.asks.get("recovery-kettle") ?? "", /Lid, part number L-1/);
  await b.say(again, { answer: "confirm" });
  assert.deepEqual([recovery(b, "recovery-kettle")?.["asks_for"], recovery(b, "recovery-kettle")?.["goods"]], ["money", [{ what: "Lid", part_number: "L-1", count: 1 }]]);
}));

test("a cost that does not add up is sent back, and one whose rate was rounded is taken", on(async (b) => {
  b.put(SupportCase, kettle); b.put(DecisionRecord, chose("kettle", "lids"));
  const cost = (amount: number): Value => ({ asks_for: "money", costs: [{ what: "labour", quantity: 3, rate: 33.33, sum: { amount, currency: "USD" } }] });
  const r = await b.say(await b.run(), yes(cost(120)));
  assert.match(JSON.stringify(r.trace.lines), /120 USD, and 3 times 33.33 is 99.99/);
  await b.say(r, yes(cost(100)));
  assert.ok(recovery(b, "recovery-kettle"));
}));

test("a claim a person wrote by hand is asked about by itself, keeps its recall, and one in dispute stays so", on(async (b) => {
  const mine: Value = { id: "by-hand", supplier: "lids", fault: "Test fault", asks_for: "repair", recall: "test-recall", status: "disputed" };
  b.put(SupplierRecoveryClaim, mine);
  const r = await b.run();
  assert.deepEqual(askedOf(r), ["by-hand"]);
  await b.say(r, yes({ agreed }));
  assert.deepEqual(recovery(b, "by-hand"), { ...mine, agreed });
}));

test("a case that joins a recall while the agreement is asked about is shown in the question, and the claim names it", on(async (b) => {
  b.put(SupportCase, kettle); b.put(DecisionRecord, chose("kettle", "lids"));
  await b.say(await b.run(), yes({ asks_for: "money" }));
  b.put(SupportCase, { ...kettle, recall: "kettles" });
  const r = await b.run();
  assert.match(r.asks.get("recovery-kettle") ?? "", /recall kettles/);
  await b.say(r, yes({ agreed }));
  assert.equal(recovery(b, "recovery-kettle")?.["recall"], "kettles");
}));

test("a day that has not come, and an agreement from before the claim was sent, are sent back with the day", on(async (b) => {
  b.put(SupplierRecoveryClaim, { id: "by-hand", supplier: "lids", fault: "Test fault", asks_for: "repair" });
  let r = await b.run();
  for (const [fill, why] of [[{ agreed: { ...agreed, on: "2026-12-24" } }, /agreed names 2026-12-24/], [{ agreed, sent_on: "2026-11-30" }, /2026-11-29.*2026-11-30/], [{ agreed, sent_on: "2026-11-20", answers: [{ on: "2026-11-10", said: "Test answer" }] }, /answers names 2026-11-10/]] as const) {
    r = await b.say(r, yes(fill));
    assert.match(JSON.stringify(r.trace.lines), why);
    assert.equal(recovery(b, "by-hand")?.["agreed"], undefined);
  }
}));

test("a walk: a claim is approved, a supplier is chosen, claimed from and agreed with, each asked once", on(async (b) => {
  b.put(SupportCase, { ...kettle, recall: "kettles" }); b.put(WarrantyClaim, failed); b.put(ProductRegistration, unit); b.put(DecisionRecord, decided("warranty-claim-kettle", "Test question?", "approve", ["support/cases/kettle.json"]));
  assert.deepEqual(askedOf(await b.run()), []);
  const open = b.records(DecisionRecord).find((d) => d["id"] === "recover-kettle");
  assert.equal(open?.["status"], "open");
  b.put(DecisionRecord, { ...open, status: "decided", answer: "lids", decided_at: "2026-11-25T09:00:00Z" });
  const claim = await b.run();
  assert.deepEqual([askedOf(claim), b.records(SupplierRecoveryClaim)], [["recovery-kettle"], []]);
  const talks = await b.say(claim, yes({ asks_for: "money", costs: [{ what: "parts", sum: { amount: 12, currency: "USD" } }, { what: "freight", sum: { amount: 3, currency: "EUR" } }] }));
  assert.match(talks.asks.get("recovery-kettle") ?? "", /Lids Limited.*12 USD and 3 EUR.*recall kettles/s);
  const end = await b.say(talks, yes({ agreed, sent_on: "2026-11-26" }));
  assert.equal(end.trace.outcome, "done");
  assert.deepEqual([recovery(b, "recovery-kettle")?.["status"], recovery(b, "recovery-kettle")?.["recall"], recovery(b, "recovery-kettle")?.["agreed"]], ["issued", "kettles", agreed]);
  const before = [DecisionRecord, Request, SupplierRecoveryClaim].map(b.records), again = await b.run();
  assert.deepEqual([again.trace.outcome, askedOf(again), [DecisionRecord, Request, SupplierRecoveryClaim].map(b.records)], ["done", [], before]);
  assert.deepEqual([before[0]?.length, before[1]?.length], [2, 1]);
}));
