// What 6.3.3 does with several claims, suppliers and recalls at once, and with none. The worked examples of
// ../../silent-activities play one of each.
//   node packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.3-manage-supplier-recovery/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";
import { claim, decided, recall, supplier } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { business, having, idsOf, run, textOf } from "../test-business.ts";
import { program } from "./program.ts";

const kettle: Value = { ...claim, id: "kettle", product: "kettle-one", root_cause: "The lid cracked", refund: { amount: 40, currency: "USD", decision: "warranty-claim-kettle" } };
const lamp: Value = { ...claim, id: "lamp", product: "lamp-one", root_cause: "The switch burned" };
const answer = (id: string, said: string): Value => decided(id, "Test question?", said, []);
const lids: Value = { ...supplier, id: "lids", name: "Lids Limited" }, wires: Value = { ...supplier, id: "wires", name: "Wires Limited", status: "retired" }, hopeful: Value = { ...supplier, id: "hopeful", name: "Hopeful Limited", status: "candidate" };
const suppliers = [wires, hopeful, lids];
const approved = [answer("warranty-claim-kettle", "approve"), answer("warranty-claim-lamp", "approve")];

test("6.3.3.1 asks about each approved claim and offers every supplier that may have delivered", () => {
  const { wrote, done, after } = run(program, "6.3.3.1", business([SupportCase, [kettle, lamp, { ...kettle, id: "mug" }]], [DecisionRecord, [...approved, answer("warranty-claim-mug", "reject")]], [Supplier, suppliers]));
  assert.deepEqual(idsOf(wrote), ["recover-kettle", "recover-lamp"]);
  assert.deepEqual(wrote.map((r) => r.value["options"]), [["lids", "wires", "no claim"], ["lids", "wires", "no claim"]]);
  assert.match(textOf(wrote, "recover-kettle"), /The lid cracked.*40 USD/);
  assert.match(textOf(wrote, "recover-lamp"), /The switch burned.*does not say yet what it cost/);
  assert.ok(done);
  assert.deepEqual(run(program, "6.3.3.1", after).wrote, []);
});

test("6.3.3.1 names what the parts and labour cost, and what was given back only when the warranty claim names no cost", () => {
  const b = business([SupportCase, [kettle, lamp]], [WarrantyClaim, [{ id: "lamp-claim", case: "lamp", status: "open", cost: { amount: 25, currency: "USD" } }]], [DecisionRecord, approved], [Supplier, suppliers]);
  const { wrote } = run(program, "6.3.3.1", b);
  assert.match(textOf(wrote, "recover-lamp"), /it cost 25 USD/);
  assert.match(textOf(wrote, "recover-kettle"), /it cost 40 USD/);
});

test("6.3.3.1 does not open while no claim is approved", () => {
  assert.equal(run(program, "6.3.3.1", business([SupportCase, [kettle]], [DecisionRecord, [answer("warranty-claim-kettle", "reject")]], [Supplier, suppliers])).opened, false);
});

test("6.3.3.1 asks to withdraw only the question whose claim is no longer approved", () => {
  const first = run(program, "6.3.3.1", business([SupportCase, [kettle, lamp]], [DecisionRecord, approved], [Supplier, suppliers])).after, open = [...first.values()].flat().filter((r) => r.id.startsWith("recover-")).map((r) => r.value);
  assert.deepEqual(run(program, "6.3.3.1", having(first, DecisionRecord, [...open, answer("warranty-claim-kettle", "reject"), answer("warranty-claim-lamp", "approve")])).withdraw, ["recover-kettle"]);
});

test("6.3.3.2 asks for one agreement for each supplier a person chose, each with the recall of its own product", () => {
  const recalls = [{ ...recall, id: "lamps", product: "lamp-one", units: 7 }, { ...recall, id: "kettles", product: "kettle-one", units: 12 }, { ...recall, id: "old-kettles", product: "kettle-one", units: 99, status: "withdrawn" }];
  const b = business([SupportCase, [kettle, lamp]], [DecisionRecord, [answer("recover-kettle", "lids"), answer("recover-lamp", "wires"), answer("recover-mug", "no claim")]], [Supplier, suppliers], [Recall, recalls]);
  const { wrote, done, after } = run(program, "6.3.3.2", b, "2027-01-04");
  assert.deepEqual(wrote.map((r) => [r.id, r.value["basis"], r.value["raised"]]), [
    ["wants-contract--decision-record--recover-kettle", ["decision-record/recover-kettle", "supplier/lids", "recall/kettles"], "2027-01-04"], ["wants-contract--decision-record--recover-lamp", ["decision-record/recover-lamp", "supplier/wires", "recall/lamps"], "2027-01-04"],
  ]);
  assert.match(textOf(wrote, "wants-contract--decision-record--recover-kettle"), /Lids Limited.*12 units/);
  assert.match(textOf(wrote, "wants-contract--decision-record--recover-lamp"), /Wires Limited.*7 units/);
  assert.ok(done);
  assert.deepEqual(run(program, "6.3.3.2", after).wrote, []);
});

test("6.3.3.2 names no recall of another product, and opens for no other decision of the business", () => {
  const b = business([SupportCase, [kettle]], [DecisionRecord, [answer("recover-kettle", "lids")]], [Supplier, suppliers], [Recall, [{ ...recall, id: "lamps", product: "lamp-one" }]]);
  assert.deepEqual(run(program, "6.3.3.2", b).wrote.map((r) => r.value["basis"]), [["decision-record/recover-kettle", "supplier/lids"]]);
  assert.equal(run(program, "6.3.3.2", having(b, DecisionRecord, [answer("who-makes-the-lids", "lids")])).opened, false);
});
