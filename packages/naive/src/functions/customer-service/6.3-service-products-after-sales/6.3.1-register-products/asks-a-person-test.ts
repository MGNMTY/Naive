// What 6.3.1 does beyond its worked example (../../asked-activities/asked.ts): registrations a person wrote by hand, a
// case that changes while the question stands, and one walk through the process. Each test runs the program for real.
//   node packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.1-register-products/asks-a-person-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { onBusiness, type Ran, type TestBusiness } from "../../business-for-tests.ts";
import { TODAY, type Value } from "../../silent-activities/shape.ts";
import { program } from "./program.ts";

const wrote = (id: string, more: Value = {}): Value => ({ id, opened: "2026-11-20T09:00:00Z", channel: "email", kind: "request", customer: "ana", product: "kettle", summary: "Test summary", reason: "registration", status: "open", ...more });
const sale = (more: Value = {}): Value => ({ id: "sale", customer: "ana", issue_date: "2026-11-01", status: "settled", lines: [{ id: "line", description: "Test line", product: "kettle", quantity: 2 }], ...more });
const unit = (b: TestBusiness, id: string): Value => { const r = b.records(ProductRegistration).find((x) => x["id"] === id); assert.ok(r, `${id} is there`); return r; };
/** The business's own run, and then one for each registration that has not ended. */
const runs = async (b: TestBusiness): Promise<readonly Ran[]> => { const out = [await b.run()]; for (const r of b.records(ProductRegistration)) out.push(await b.run(String(r["id"]))); return out; };
const askedOf = (all: readonly Ran[]): readonly string[] => all.flatMap((r) => [...r.asks.keys()]).toSorted();
const about = (all: readonly Ran[], id: string): Ran => { const r = all.find((x) => x.asks.has(id)); assert.ok(r, `${id} is asked about`); return r; };
const yes = (fill: Value) => ({ answer: "confirm", fill }) as const;
const on = (t: (_b: TestBusiness) => Promise<void>) => () => onBusiness(program, TODAY, t);

test("a business where nobody registers anything is done and asks nobody", on(async (b) => {
  b.put(SupportCase, wrote("bill", { reason: "billing" }));
  const all = await runs(b);
  assert.deepEqual([all.map((r) => r.trace.outcome), b.records(ProductRegistration)], [["done"], []]);
}));

for (const [channel, by] of [["phone", "phone"], ["form", "web"], ["in-app", "web"], ["chat", "web"], ["social", undefined]] as const)
  test(`a unit registered by ${channel} says ${by ?? "nothing of how"}`, on(async (b) => {
    b.put(SupportCase, wrote("one", { channel }));
    await runs(b);
    assert.deepEqual(unit(b, "registration-one"), { id: "registration-one", status: "proposed", product: "kettle", customer: "ana", registered_on: "2026-11-20", ...(by ? { registered_by: by } : {}) });
  }));

for (const [when, more] of [["was voided", { status: "void" }], ["is another customer's", { customer: "ben" }], ["holds another product", { lines: [{ id: "line", description: "Test line", product: "lamp", quantity: 1 }] }], ["holds another product and a delivery", { lines: [{ id: "line", description: "Test line", product: "lamp", quantity: 1 }, { id: "delivery", description: "Delivery", quantity: 1 }] }]] as const)
  test(`an order that ${when} is not taken for the sale of the unit`, on(async (b) => {
    b.put(SalesOrder, sale(more)); b.put(SupportCase, wrote("one", { order: "sale" }));
    await runs(b);
    assert.deepEqual([unit(b, "registration-one")["order"], unit(b, "registration-one")["bought_on"]], [undefined, undefined]);
  }));

test("a case that is corrected while the question stands corrects the record, and what a person says goes on the corrected one", on(async (b) => {
  b.put(SupportCase, wrote("one", { order: "sale" })); b.put(SalesOrder, sale());
  const before = about(await runs(b), "registration-one");
  b.put(SupportCase, wrote("one", { product: "lamp" }));
  // The yes was to the kettle, so it is not taken for the lamp.
  const now = await b.say(before, yes({ batch: "B-1" }));
  assert.equal(unit(b, "registration-one")["status"], "proposed");
  assert.match(now.asks.get("registration-one") ?? "", /lamp/);
  await b.say(now, { answer: "confirm" });
  assert.deepEqual(unit(b, "registration-one"), { id: "registration-one", status: "active", product: "lamp", customer: "ana", registered_on: "2026-11-20", registered_by: "email", batch: "B-1" });
  b.put(SupportCase, wrote("one", { product: "kettle" }));
  assert.deepEqual(askedOf(await runs(b)), []);
  assert.equal(unit(b, "registration-one")["product"], "lamp", "a confirmed registration is not rewritten");
}));

test("the day a person says the customer got it stands before the day of the order", on(async (b) => {
  b.put(SupportCase, wrote("one", { order: "sale" })); b.put(SalesOrder, sale());
  await b.say(about(await runs(b), "registration-one"), yes({ serial: "S-1", bought_on: "2026-11-05" }));
  assert.deepEqual([unit(b, "registration-one")["bought_on"], unit(b, "registration-one")["order"]], ["2026-11-05", "sale"]);
}));

test("a case that turns out to be about something else is not asked about any more", on(async (b) => {
  b.put(SupportCase, wrote("one"));
  assert.deepEqual(askedOf(await runs(b)), ["registration-one"]);
  b.put(SupportCase, wrote("one", { reason: "billing" }));
  assert.deepEqual(askedOf(await runs(b)), []);
}));

test("a registration a person wrote by hand is asked about while it is proposed, stays as they wrote it, and is left alone once it is in force", on(async (b) => {
  const mine: Value = { id: "by-hand", status: "proposed", product: "kettle", customer: "ben", registered_on: "2026-11-02", bought_from: "Test shop" };
  b.put(ProductRegistration, mine); b.put(ProductRegistration, { ...mine, id: "in-force", status: "active", serial: "S-9" });
  const all = await runs(b);
  assert.deepEqual(askedOf(all), ["by-hand"]);
  await b.say(about(all, "by-hand"), yes({ serial: "S-1" }));
  assert.deepEqual(unit(b, "by-hand"), { ...mine, status: "active", serial: "S-1" });
}));

test("a serial number that is somebody else's, and a day that cannot be, are sent back", on(async (b) => {
  b.put(ProductRegistration, { id: "bens", status: "active", product: "kettle", customer: "ben", registered_on: "2026-11-02", serial: "S-1" });
  b.put(SupportCase, wrote("one"));
  let r = about(await runs(b), "registration-one");
  for (const [fill, why] of [[{ serial: "S-1" }, /S-1.*bens/], [{ serial: "S-2", bought_on: "2027-01-05" }, /2027-01-05/], [{ serial: "S-2", bought_on: "2026-11-25" }, /2026-11-20/]] as const) {
    r = await b.say(r, yes(fill));
    assert.match(JSON.stringify(r.trace.lines), why);
    assert.equal(unit(b, "registration-one")["status"], "proposed");
  }
}));

test("a walk: two customers register, one unit is confirmed, one is not known yet, and nothing is asked twice", on(async (b) => {
  b.put(SalesOrder, sale()); b.put(SupportCase, wrote("one", { order: "sale" })); b.put(SupportCase, wrote("two", { customer: "ben" })); b.put(SupportCase, wrote("no-name", { customer: undefined }));
  const all = await runs(b);
  assert.deepEqual(askedOf(all), ["registration-one", "registration-two"]);
  assert.match(all[0]?.trace.lowered?.join() ?? "", /no-name/);
  const done = await b.say(about(all, "registration-one"), yes({ serial: "S-1", proof: ["receipt.pdf"], reach: { safety: "post" } }));
  assert.equal(done.trace.outcome, "done");
  assert.deepEqual(unit(b, "registration-one"), { id: "registration-one", status: "active", product: "kettle", customer: "ana", order: "sale", bought_on: "2026-11-01", registered_on: "2026-11-20", registered_by: "email", serial: "S-1", proof: ["receipt.pdf"], reach: { safety: "post" } });
  const no = await b.say(about(all, "registration-two"), { answer: "reject" });
  assert.notEqual(no.trace.outcome, "done");
  assert.deepEqual([unit(b, "registration-two")["status"], askedOf(await runs(b))], ["proposed", []]);
}));
