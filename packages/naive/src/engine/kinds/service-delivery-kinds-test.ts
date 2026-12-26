// The service offer, the service engagement, and the changes of scope and deliverables inside one (APQC 5.1 to 5.4):
// every move each may make, written out here by hand, and every pair of states it may not. The router's side, two
// people at once and a process that dies halfway are in interfaces/tests/service-delivery-door-test.ts.
//
//   node packages/naive/src/engine/kinds/service-delivery-kinds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { draft as draftEngagement } from "../generators/service-engagement.ts";
import { draft as draftOffer } from "../generators/service-offer.ts";
import { ask, at, holds } from "./every-pair.ts";

test("an offer goes on sale and off it by a person, and Naive may drop a draft", () => holds("service-offer", [
  "draft > offered", "draft > retired!", "offered > retired",
]));

test("an engagement is started, paused, closed and cancelled by a person", () => holds("service-engagement", [
  "proposed > active", "proposed > cancelled",
  "active > paused", "active > closed", "active > cancelled",
  "paused > active", "paused > cancelled",
]));

test("a change of scope is approved or turned down once, by a person", () => holds("service-engagement-changes", [
  "requested > approved", "requested > rejected",
]));

test("Naive may say work on a deliverable began, and a person hands it over and records the client's answer", () => holds("service-engagement-deliverables", [
  "planned > in-progress!", "in-progress > delivered",
  "delivered > accepted", "delivered > rejected",
  "rejected > in-progress!",
]));

test("Naive's own code writes the first state of each and nothing a person decides", () => {
  for (const [kind, first, further] of [
    ["service-offer", "draft", "offered"], ["service-engagement", "proposed", "active"],
    ["service-engagement-changes", "requested", "approved"], ["service-engagement-deliverables", "planned", "delivered"],
  ] as const) {
    assert.equal(ask(kind, null, at(kind, first), "code").then, "pass", `${kind} written ${first}`);
    assert.equal(ask(kind, null, at(kind, first), "agent").then, "hold", `${kind} written ${first} by an agent`);
    assert.equal(ask(kind, null, at(kind, further), "code").then, "hold", `${kind} written ${further} at once`);
  }
});

test("one deliverable's move is judged on its own, whatever stands beside it", () => {
  const two = (a: string, b: string) => ({ id: "e", deliverables: [{ id: "a", status: a }, { id: "b", status: b }] });
  const kind = "service-engagement-deliverables";
  assert.equal(ask(kind, two("accepted", "planned"), two("accepted", "in-progress"), "code").then, "pass");
  assert.equal(ask(kind, two("delivered", "planned"), two("accepted", "in-progress"), "code").then, "hold", "one of the two is a person's");
  assert.equal(ask(kind, two("accepted", "planned"), two("planned", "in-progress"), "person").then, "refuse", "one of the two has no row");
});

test("a status the kind does not know is refused, on the record that stands and on the one being written", () => {
  assert.equal(ask("service-offer", { id: "o", status: "live" }, at("service-offer", "offered"), "person").then, "refuse");
  assert.equal(ask("service-offer", at("service-offer", "draft"), { id: "o", status: "live" }, "person").then, "refuse");
});

test("what the generators draft starts at a state Naive's own code may write", () => {
  const o = draftOffer({ name: "Coaching", outcome: "A plan", includes: ["Six calls"], price_model: "fixed" });
  const e = draftEngagement({ client: "acme", title: "Coaching", deliverables: [{ id: "plan", description: "A plan", acceptance: "They sign it" }] } as Parameters<typeof draftEngagement>[0]);
  assert.deepEqual([o.ok, o.draft?.status, e.ok, e.draft?.status, e.draft?.deliverables[0]?.status], [true, "draft", true, "proposed", "planned"]);
  assert.equal(ask("service-offer", null, o.draft, "code").then, "pass");
  for (const kind of ["service-engagement", "service-engagement-changes", "service-engagement-deliverables"]) assert.equal(ask(kind, null, e.draft, "code").then, "pass", kind);
});
