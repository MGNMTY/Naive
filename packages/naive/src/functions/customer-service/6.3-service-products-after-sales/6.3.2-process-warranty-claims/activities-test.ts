// What 6.3.2 does with several claims at once, with none, and when a person decides again. The worked examples of
// ../../silent-activities play one claim each.
//   node packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.2-process-warranty-claims/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";
import { claim, decided, question, sale } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { all, business, having, idsOf, run, textOf } from "../test-business.ts";
import { program } from "./program.ts";

const kettle: Value = { ...claim, id: "kettle", customer: "ann", order: "order-kettle", root_cause: "The lid cracked", refund: { amount: 40, currency: "USD", decision: "warranty-claim-kettle" } };
const lamp: Value = { ...claim, id: "lamp", customer: "bob", order: "order-lamp", channel: "phone", root_cause: "The switch burned", refund: { amount: 15.5, currency: "EUR", decision: "warranty-claim-lamp" } };
const sales = [{ ...sale, id: "order-lamp", customer: "bob", issue_date: "2025-02-02" }, { ...sale, id: "order-kettle", customer: "ann", issue_date: "2026-03-03" }];
const answer = (of: string, said: string, more: Value = {}): Value => ({ ...decided(`warranty-claim-${of}`, "Is the claim covered?", said, [`support/cases/${of}.json`]), ...more });
const letter = (id: string, of: readonly string[], more: Value = {}): Value => ({
  id, kind: "document", title: "Test answer", built_from: of.flatMap((c) => [{ record: `decisions/warranty-claim-${c}.decision.json` }, { record: `support/cases/${c}.json` }]), built_at: "2026-11-26T09:00:00Z", published: true, ...more,
});

test("6.3.2.6 asks about each claim with its own cause and its own sale, and about no other case", () => {
  const { wrote, done } = run(program, "6.3.2.6", business([SupportCase, [question, kettle, lamp]], [SalesOrder, sales]));
  assert.deepEqual(idsOf(wrote), ["warranty-claim-kettle", "warranty-claim-lamp"]);
  assert.match(textOf(wrote, "warranty-claim-kettle"), /The lid cracked.*2026-03-03/);
  assert.match(textOf(wrote, "warranty-claim-lamp"), /The switch burned.*2025-02-02/);
  assert.ok(done);
});

test("6.3.2.6 does not open while no case is a claim with a cause", () => {
  const { opened, wrote } = run(program, "6.3.2.6", business([SupportCase, [question, { ...kettle, root_cause: undefined }]]));
  assert.deepEqual([opened, wrote.length], [false, 0]);
});

test("6.3.2.6 says when the sale was to somebody else", () => {
  const { wrote } = run(program, "6.3.2.6", business([SupportCase, [kettle]], [SalesOrder, [{ ...sale, id: "order-kettle", customer: "carol" }]]));
  assert.match(textOf(wrote, "warranty-claim-kettle"), /to carol and not to ann/);
});

test("6.3.2.6 corrects only the open question whose claim changed, and writes nothing on a third run", () => {
  const first = run(program, "6.3.2.6", business([SupportCase, [kettle, lamp]], [SalesOrder, sales]));
  const second = run(program, "6.3.2.6", having(first.after, SupportCase, [{ ...kettle, root_cause: "The hinge broke" }, lamp]));
  assert.deepEqual(idsOf(second.wrote), ["warranty-claim-kettle"]);
  assert.deepEqual(run(program, "6.3.2.6", second.after).wrote, []);
});

test("6.3.2.6 asks to withdraw the question of a claim that is gone and leaves every other decision of the business alone", () => {
  const { after } = run(program, "6.3.2.6", business([SupportCase, [kettle, lamp]], [DecisionRecord, [{ id: "pricing", question: "Which price?", status: "open" }]]));
  const later = run(program, "6.3.2.6", having(after, SupportCase, [lamp]));
  assert.deepEqual([later.withdraw, later.done], [["warranty-claim-kettle"], true]);
  assert.deepEqual(run(program, "6.3.2.6", having(after, SupportCase, [])).withdraw, ["warranty-claim-kettle", "warranty-claim-lamp"]);
});

test("6.3.2.7 tells each claimant once and only about their own claim", () => {
  const b = business([SupportCase, [kettle, lamp]], [DecisionRecord, [answer("lamp", "reject"), answer("kettle", "approve")]], [Artifact, [letter("to-bob", ["lamp"]), letter("to-ann", ["kettle"], { built_at: "2026-11-27T09:00:00Z" })]]);
  const { wrote, after, done } = run(program, "6.3.2.7", b);
  assert.deepEqual(wrote.map(({ value: v }) => [v["customer"], v["kind"], v["happened_at"], v["about"]]).toSorted(), [
    ["ann", "email", "2026-11-27T09:00:00Z", "The warranty claim kettle was approved"], ["bob", "call", "2026-11-26T09:00:00Z", "The warranty claim lamp was rejected"],
  ]);
  assert.ok(done);
  assert.deepEqual(run(program, "6.3.2.7", after).wrote, []);
});

test("6.3.2.7 keeps nothing for a claimant whose letter did not go out", () => {
  const { wrote } = run(program, "6.3.2.7", business([SupportCase, [kettle, lamp]], [DecisionRecord, [answer("lamp", "reject"), answer("kettle", "approve")]], [Artifact, [letter("to-ann", ["kettle"]), letter("to-bob", ["lamp"], { published: false })]]));
  assert.deepEqual(wrote.map((r) => r.value["customer"]), ["ann"]);
});

test("6.3.2.7 takes a report on several claims for no letter, and the same letter in two formats for one", () => {
  const b = business([SupportCase, [kettle, lamp]], [DecisionRecord, [answer("lamp", "reject"), answer("kettle", "approve")]], [Artifact, [letter("report", ["kettle", "lamp"])]]);
  assert.equal(run(program, "6.3.2.7", b).opened, false);
  assert.equal(run(program, "6.3.2.7", having(b, Artifact, [letter("to-ann-pdf", ["kettle"]), letter("to-ann-web", ["kettle"])])).wrote.length, 1);
});

test("6.3.2.7 keeps a second exchange when the claim was decided again and a new letter went out, and none before that", () => {
  const first = run(program, "6.3.2.7", business([SupportCase, [kettle]], [DecisionRecord, [answer("kettle", "reject")]], [Artifact, [letter("to-ann", ["kettle"])]])).after;
  const again = having(first, DecisionRecord, [answer("kettle", "approve", { version: 2, decided_at: "2026-12-03T09:00:00Z" })]);
  assert.deepEqual(run(program, "6.3.2.7", again).wrote, []);
  const { wrote } = run(program, "6.3.2.7", having(again, Artifact, [letter("to-ann", ["kettle"]), letter("to-ann-again", ["kettle"], { built_at: "2026-12-04T09:00:00Z" })]));
  assert.deepEqual(wrote.map((r) => [r.value["happened_at"], r.value["about"]]), [["2026-12-04T09:00:00Z", "The warranty claim kettle was approved"]]);
});

test("6.3.2.8 asks for one payment for each approved claim that names an amount", () => {
  const vase = { ...kettle, id: "vase", refund: undefined }, mug = { ...kettle, id: "mug" };
  const { wrote, done } = run(program, "6.3.2.8", business([SupportCase, [vase, mug, lamp, kettle]], [DecisionRecord, [answer("mug", "reject"), answer("kettle", "approve"), answer("lamp", "approve"), answer("vase", "approve")]]), "2027-01-04");
  assert.deepEqual(wrote.map((r) => [r.value["about"], r.value["raised"]]).toSorted(), [["Pay ann 40 USD for the warranty claim kettle", "2027-01-04"], ["Pay bob 15.5 EUR for the warranty claim lamp", "2027-01-04"]]);
  assert.ok(done);
});

test("6.3.2.8 asks to withdraw the payment of a claim a person has rejected since, and keeps the day a corrected one was raised", () => {
  const before = business([SupportCase, [kettle, lamp]], [DecisionRecord, [answer("kettle", "approve"), answer("lamp", "approve")]]), first = run(program, "6.3.2.8", before).after;
  const later = run(program, "6.3.2.8", having(having(first, DecisionRecord, [answer("kettle", "reject"), answer("lamp", "approve")]), SupportCase, [kettle, { ...lamp, refund: { amount: 20, currency: "EUR", decision: "warranty-claim-lamp" } }]), "2027-01-04");
  assert.deepEqual([later.withdraw, later.done], [["wants-payment--decision-record--warranty-claim-kettle"], true]);
  assert.deepEqual(later.wrote.map((r) => [r.id, r.value["raised"]]), [["wants-payment--decision-record--warranty-claim-lamp", "2026-12-01"]]);
  assert.equal(all(later.after, Request).length, 2);
});

test("6.3.2.8 opens on a claim that gets a repair, also when the customer withdrew another claim that asked for money", () => {
  const claims = [{ id: "live", case: "kettle", status: "active", remedy: { what: "repair" } }, { id: "taken-back", case: "kettle", status: "withdrawn", asks_for: "refund" }];
  const { opened, wrote } = run(program, "6.3.2.8", business([SupportCase, [{ ...kettle, refund: undefined }]], [DecisionRecord, [answer("kettle", "approve")]], [WarrantyClaim, claims]));
  assert.deepEqual([opened, wrote.length], [true, 0]);
});
