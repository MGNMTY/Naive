// A warranty claim from the letter a customer writes to its last check, with every answer given, and what the worked
// examples of ../../asked-activities do not try: a claim a person wrote by hand, records that change while a question
// stands, and claims nobody can answer for yet. Each test runs the program for real, with no model.
//   node packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.2-process-warranty-claims/asks-a-person-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { process } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../records/types/returned-item.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";
import { onBusiness, type Ran, type TestBusiness } from "../../business-for-tests.ts";
import { TODAY, type Value } from "../../silent-activities/shape.ts";
import { program as whole } from "./program.ts";

const program = process(whole.element, { ...whole, requires: {} });
const kettle: Value = { id: "kettle", opened: "2026-11-20T09:00:00Z", channel: "email", kind: "problem", customer: "ann", product: "test-kettle", summary: "The lid does not close.", reason: "warranty", root_cause: "The hinge broke", status: "open" };
const lamp: Value = { ...kettle, id: "lamp", customer: "bob", product: "test-lamp", summary: "It does not light" };
const unit = (id: string, more: Value = {}): Value => ({ id, status: "active", product: "test-kettle", customer: "ann", serial: `serial-${id}`, bought_on: "2026-05-01", registered_on: "2026-05-02", ...more });
const spend: Value = { id: "test-spend", vendor: "Test vendor", purpose: "Test purpose", amount: 1, currency: "USD", cadence: "monthly", account: "test-account", function: "customer-service", status: "active" };
const hinge: Value = { id: "hinges", name: "Test hinges", supplies: ["Hinge"], status: "approved" };
const back: Value = { id: "back", status: "approved", customer: "ann", case: "kettle", reason: "Test reason", lines: [{ item: "test-kettle", quantity: 1 }] };
const arrived: Value = { id: "back-1", status: "in-progress", item: "test-kettle", return: "back", received_on: "2026-11-25" };
const letter = (of: string): Value => ({ id: `letter-${of}`, kind: "document", title: "Test answer", built_from: [{ record: `decisions/warranty-claim-${of}.decision.json` }, { record: `support/cases/${of}.json` }], built_at: "2026-12-01T10:00:00Z", published: true });

const received = { failed_on: "2026-11-18", asks_for: "repair", failed_part: { name: "Hinge" } };
const covered = { cover: { covered: "yes", term: "Two years on parts", why: "It failed in the first year" } };
const found = { investigation: { by: "test-person", found: "The hinge was cast badly" } };
const answers = { responsible: { who: "supplier", supplier: "hinges", why: "It was cast badly" } };
const allowed = { approved_up_to: { amount: 40, currency: "USD" }, remedy: { what: "repair" } };
const repaired = { done: { what: "repaired", on: "2026-11-30" }, cost: { amount: 35, currency: "USD" } };

const claim = (b: TestBusiness, of = "kettle"): Value => { const c = b.records(WarrantyClaim).find((x) => x["case"] === of); assert.ok(c, `case ${of} has a claim`); return c; };
/** Which question a run waits on, by the activity that asks it, and about which records. */
const waits = (r: Ran): readonly string[] => [r.trace.waitsOn?.split("/")[1]?.split(".").slice(0, 4).join(".") ?? r.trace.outcome, ...[...r.asks.keys()].toSorted()];
/** Says yes to the one question a run waits on, once it is the one that is expected. */
const yes = async (b: TestBusiness, r: Ran, activity: string, about: string, fill: Value = {}): Promise<Ran> => {
  assert.deepEqual(waits(r).slice(0, 1), [activity], `${r.trace.why} ${JSON.stringify(r.trace.lines.at(-1))}`);
  assert.ok(r.asks.has(about), `${activity} asks about ${about}`);
  return b.say(r, { answer: "confirm", ...(Object.keys(fill).length ? { fill } : {}) }, about);
};
const no = (b: TestBusiness, r: Ran, about: string): Promise<Ran> => b.say(r, { answer: "reject" }, about);
/** A person answers the open decision on a claim. */
const decide = (b: TestBusiness, of: string, answer: "approve" | "reject"): void => {
  const open = b.records(DecisionRecord).find((d) => d["id"] === `warranty-claim-${of}`);
  assert.equal(open?.["status"], "open");
  b.put(DecisionRecord, { ...open, status: "decided", answer, decided_at: "2026-11-28T09:00:00Z" });
};
const on = (given: readonly (readonly [Parameters<TestBusiness["put"]>[0], Value])[], t: (_b: TestBusiness) => Promise<void>) => () => onBusiness(program, TODAY, async (b) => { for (const [type, value] of given) b.put(type, value); await t(b); });

test("a claim goes from the letter to its last check: a person says what happened, decides it, and says what was done", on([
  [SupportCase, kettle], [ProductRegistration, unit("k1")], [Supplier, hinge], [SpendRegister, spend], [ReturnAuthorisation, back], [ReturnedItem, arrived],
], async (b) => {
  let r = await yes(b, await b.run(), "6.3.2.1", "claim-kettle", received);
  r = await yes(b, r, "6.3.2.2", "claim-kettle", covered);
  r = await yes(b, r, "6.3.2.3", "back-1", { checks: [{ on: "2026-11-26", by: "test-person", how: "Opened it", condition: "repairable" }] });
  assert.match(r.asks.get("claim-kettle") ?? "", /Opened it/);
  r = await yes(b, r, "6.3.2.3", "claim-kettle", found);
  assert.match(r.asks.get("claim-kettle") ?? "", /supplied by hinges/);
  r = await yes(b, r, "6.3.2.4", "claim-kettle", answers);
  r = await yes(b, r, "6.3.2.5", "claim-kettle", allowed);
  assert.deepEqual([...r.asks.keys()], []);
  decide(b, "kettle", "approve");
  b.put(Artifact, letter("kettle"));
  r = await yes(b, await b.run(), "6.3.2.9", "claim-kettle", repaired);
  r = await yes(b, r, "6.3.2.10", "claim-kettle");
  assert.equal(r.trace.outcome, "done", r.trace.why);
  assert.deepEqual(claim(b), {
    id: "claim-kettle", case: "kettle", registration: "k1", status: "resolved", ...received, ...covered, ...found, ...answers, ...allowed, ...repaired,
    decision: "warranty-claim-kettle", checked: { on: TODAY, by: "test-person" },
  });
  assert.deepEqual(b.records(Request).filter((x) => x["wants"] === "payment"), []);
  assert.deepEqual(waits(await b.run()), ["done"]);
}));

test("a claim no warranty covers is not examined, and once it is rejected code writes it down as refused and a person ends it", on([
  [SupportCase, kettle], [SpendRegister, spend],
], async (b) => {
  let r = await yes(b, await b.run(), "6.3.2.1", "claim-kettle", received);
  const cover = { cover: { covered: "no", term: "Wear is not covered", why: "It is worn" } };
  r = await yes(b, r, "6.3.2.2", "claim-kettle", cover);
  assert.deepEqual([...r.asks.keys()], []);
  decide(b, "kettle", "reject");
  b.put(Artifact, letter("kettle"));
  r = await b.run();
  assert.deepEqual(claim(b)["done"], { what: "refused", on: "2026-11-28" });
  r = await yes(b, r, "6.3.2.10", "claim-kettle");
  assert.equal(r.trace.outcome, "done", r.trace.why);
  assert.deepEqual(claim(b), { id: "claim-kettle", case: "kettle", status: "resolved", ...received, ...cover, decision: "warranty-claim-kettle", done: { what: "refused", on: "2026-11-28" }, checked: { on: TODAY, by: "test-person" } });
}));

test("a claim that is rejected before anybody examined it is asked about no more", on([
  [SupportCase, kettle], [WarrantyClaim, { id: "claim-kettle", case: "kettle", status: "open", ...received, ...covered }],
  [DecisionRecord, { id: "warranty-claim-kettle", question: "Test question?", options: ["approve", "reject"], status: "decided", answer: "reject", decided_at: "2026-11-28T09:00:00Z", reasons: [{ claim: "Test reason", kind: "context", citations: [{ ref: "support/cases/kettle.json" }] }] }],
], async (b) => assert.deepEqual([...(await b.run()).asks.keys()], [])));

test("a no lets the claims that were answered go on, and the next run asks again", on([[SupportCase, kettle], [SupportCase, lamp]], async (b) => {
  let r = await b.run();
  assert.deepEqual(waits(r), ["6.3.2.1", "claim-kettle", "claim-lamp"]);
  r = await no(b, await yes(b, r, "6.3.2.1", "claim-kettle", received), "claim-lamp");
  assert.deepEqual(waits(r), ["6.3.2.2", "claim-kettle"]);
  r = await no(b, r, "claim-kettle");
  assert.equal(r.trace.outcome, "waiting");
  assert.match(JSON.stringify(r.trace.lowered), /when it failed.*claim-lamp/);
  assert.deepEqual(waits(await b.run()), ["6.3.2.1", "claim-lamp"]);
}));

test("a claim a person wrote by hand is asked about under its own name, and its case gets no second one", on([
  [SupportCase, kettle], [WarrantyClaim, { id: "anns-kettle", case: "kettle", failed_on: "2026-11-18" }],
], async (b) => {
  const r = await yes(b, await b.run(), "6.3.2.1", "anns-kettle", { asks_for: "refund" });
  assert.deepEqual(b.records(WarrantyClaim), [{ id: "anns-kettle", case: "kettle", failed_on: "2026-11-18", asks_for: "refund" }]);
  assert.deepEqual(waits(r), ["6.3.2.2", "anns-kettle"]);
}));

test("a case that turns out to be no claim while the question stands is asked about no more, and nothing of it is made up", on([[SupportCase, kettle]], async (b) => {
  await b.run();
  b.put(SupportCase, { ...kettle, reason: "billing" });
  assert.deepEqual([...(await b.run()).asks.keys()], []);
  assert.deepEqual(claim(b), { id: "claim-kettle", case: "kettle", status: "open" });
}));

test("a unit is named only when one can be meant, and one registered later is found", on([[SupportCase, kettle], [ProductRegistration, unit("k1")], [ProductRegistration, unit("k2", { bought_on: "2026-11-19" })], [SupportCase, lamp]], async (b) => {
  let r = await b.run();
  assert.equal(claim(b)["registration"], undefined);
  assert.match(r.asks.get("claim-kettle") ?? "", /k1 .*k2/);
  r = await b.say(r, { answer: "confirm", fill: { ...received, registration: "k3" } }, "claim-kettle");
  assert.match(JSON.stringify(r.trace.lines), /k3, and no such unit is registered/);
  r = await b.say(r, { answer: "confirm", fill: { registration: "k2" } }, "claim-kettle");
  assert.match(JSON.stringify(r.trace.lines), /before the unit was bought on 2026-11-19/);
  r = await no(b, await b.say(r, { answer: "confirm", fill: { registration: "k1" } }, "claim-kettle"), "claim-lamp");
  assert.equal(claim(b)["registration"], "k1");
  await no(b, r, "claim-kettle");
  b.put(ProductRegistration, unit("l1", { product: "test-lamp", customer: "bob" }));
  await b.run();
  assert.equal(claim(b, "lamp")["registration"], "l1");
}));

test("one who was not sure is asked about the cover again once something was found, and no sum is agreed before", on([
  [SupportCase, kettle], [WarrantyClaim, { id: "claim-kettle", case: "kettle", status: "open", ...received, cover: { covered: "unsure", why: "Test doubt" } }],
], async (b) => {
  let r = await yes(b, await b.run(), "6.3.2.3", "claim-kettle", found);
  r = await yes(b, r, "6.3.2.4", "claim-kettle", { responsible: { who: "business", why: "Test reason" } });
  assert.deepEqual([...r.asks.keys()], []);
  r = await b.run();
  assert.match(r.asks.get("claim-kettle") ?? "", /cast badly/);
  r = await yes(b, r, "6.3.2.2", "claim-kettle", covered);
  assert.deepEqual(waits(r), ["6.3.2.5", "claim-kettle"]);
}));

test("a look at a unit before it arrived, or by nobody, is sent back", on([
  [SupportCase, kettle], [WarrantyClaim, { id: "claim-kettle", case: "kettle", status: "open", ...received, ...covered }], [ReturnAuthorisation, back], [ReturnedItem, arrived],
], async (b) => {
  const look = { on: "2026-11-26", by: "test-person", how: "Opened it", condition: "used" }, nameless = { on: look.on, how: look.how, condition: look.condition };
  let r = await b.run();
  for (const [checks, why] of [[[look, { ...look, on: "2026-11-24" }], /look 2 at the unit is 2026-11-24, before the unit arrived/], [[nameless], /by whom/], [[], /holds no look/]] as const) {
    r = await yes(b, r, "6.3.2.3", "back-1", { checks });
    assert.match(JSON.stringify(r.trace.lines), why);
  }
  assert.deepEqual(b.records(ReturnedItem), [arrived]);
}));

test("a difference is asked about again on a later day, and a plain yes then ends the claim", on([
  [SupportCase, kettle], [SpendRegister, spend],
  [WarrantyClaim, { id: "claim-kettle", case: "kettle", status: "open", ...received, ...repaired, cost: { amount: 45, currency: "USD" }, ...allowed, checked: { on: "2026-11-30", by: "founder", differs: "The bill is missing" } }],
], async (b) => {
  const r = await b.run();
  assert.match(r.asks.get("claim-kettle") ?? "", /more than was agreed.*The bill is missing/);
  await yes(b, r, "6.3.2.10", "claim-kettle");
  assert.deepEqual([claim(b)["status"], claim(b)["checked"]], ["resolved", { on: TODAY, by: "test-person" }]);
}));

test("a business with cases and no claim is asked nothing, and gets no claim", on([[SupportCase, { ...kettle, reason: "billing" }]], async (b) => {
  assert.deepEqual([[...(await b.run()).asks.keys()], b.records(WarrantyClaim)], [[], []]);
}));

test("a business that does not record its spending is not asked whether a claim matches", on([
  [SupportCase, kettle], [WarrantyClaim, { id: "claim-kettle", case: "kettle", status: "open", ...received, ...repaired }],
], async (b) => assert.deepEqual([...(await b.run()).asks.keys()], [])));
