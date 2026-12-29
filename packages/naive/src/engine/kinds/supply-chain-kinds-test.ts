// The supplier and the purchase order (APQC 4.2.3 to 4.2.5): every move each may make, written out here by hand, and
// every pair of states it may not. The router's side, two people at once and a process that dies halfway are in
// interfaces/tests/supply-chain-door-test.ts.
//
//   node packages/naive/src/engine/kinds/supply-chain-kinds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { draft as draftOrder } from "../generators/purchase-order.ts";
import { draft as draftSupplier } from "../generators/supplier.ts";
import { ask, at, holds } from "./every-pair.ts";

test("a supplier's standing changes only by a person, and retired is final", () => holds("supplier", [
  "candidate > approved", "candidate > conditional", "candidate > retired",
  "approved > conditional", "approved > suspended", "approved > retired",
  "conditional > approved", "conditional > suspended", "conditional > retired",
  "suspended > approved", "suspended > conditional", "suspended > retired",
]));

test("a purchase order is approved, sent, confirmed, received and closed by a person, and Naive may drop a draft", () => holds("purchase-order", [
  "draft > approved", "draft > cancelled!",
  "approved > sent", "approved > cancelled",
  "sent > confirmed", "sent > received", "sent > cancelled",
  "confirmed > received", "confirmed > cancelled",
  "received > closed",
]));

test("Naive's own code writes the first draft of each and nothing further along", () => {
  for (const [kind, first, further] of [["supplier", "candidate", "approved"], ["purchase-order", "draft", "approved"]] as const) {
    assert.equal(ask(kind, null, at(kind, first), "code").then, "pass");
    assert.equal(ask(kind, null, at(kind, further), "code").then, "hold", `${kind} written ${further} at once`);
    assert.equal(ask(kind, null, at(kind, first), "agent").then, "hold");
  }
});

test("a person writes down an order that is already closed, as a business does when it starts using Naive", () => {
  assert.equal(ask("purchase-order", null, at("purchase-order", "closed"), "person").then, "pass");
});

test("what a person approved keeps its words: an agent's change to it waits", () => {
  const was = { id: "po-1", status: "approved", currency: "USD" };
  const answer = ask("purchase-order", was, { ...was, currency: "EUR" }, "agent");
  assert.equal(answer.then, "hold");
  assert.match("why" in answer ? answer.why : "", /change to currency waits for a person/);
  assert.equal(ask("purchase-order", { ...was, status: "draft" }, { ...was, status: "draft", currency: "EUR" }, "agent").then, "pass");
});

test("a status the kind does not know is refused, on the record that stands and on the one being written", () => {
  assert.equal(ask("supplier", { id: "s", status: "approvd" }, at("supplier", "approved"), "person").then, "refuse");
  assert.equal(ask("supplier", at("supplier", "approved"), { id: "s", status: "approvd" }, "person").then, "refuse");
});

test("what the generators draft from a person's answers starts at the first state, which Naive's own code may write", () => {
  const s = draftSupplier({ name: "Box Maker", supplies: ["cartons"] });
  const o = draftOrder({ supplier: "box-maker", currency: "USD", lines: [{ item: "Carton", quantity: 3, unit_price: 2.5 }] });
  assert.deepEqual([s.ok, s.draft?.status, o.ok, o.draft?.status, o.draft?.total], [true, "candidate", true, "draft", 7.5]);
  assert.equal(ask("supplier", null, s.draft, "code").then, "pass");
  assert.equal(ask("purchase-order", null, o.draft, "code").then, "pass");
  assert.equal(ask("supplier", null, draftSupplier({ name: "Box Maker", supplies: ["cartons"], status: "approved" }).draft, "code").then, "hold");
});
