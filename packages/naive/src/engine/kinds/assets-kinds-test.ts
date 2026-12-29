// The lease and the item on the asset register (APQC 10.1.3 and 10.4): every move each may make, written out here by
// hand, and every pair of states it may not. The router's side, two people at once and a process that dies halfway are
// in interfaces/tests/assets-door-test.ts.
//
//   node packages/naive/src/engine/kinds/assets-kinds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { draft as draftAsset } from "../generators/fixed-asset.ts";
import { draft as draftLease } from "../generators/lease.ts";
import { ask, at, holds } from "./every-pair.ts";

test("a lease is signed, put under notice and ended by a person, and Naive may drop one nobody signed", () => holds("lease", [
  "proposed > active", "proposed > ended!",
  "active > notice-given", "active > ended",
  "notice-given > active", "notice-given > ended",
]));

test("an item moves between use, storage and repair by a person, and disposed is final", () => holds("fixed-asset", [
  "in-use > in-storage", "in-use > in-repair", "in-use > disposed",
  "in-storage > in-use", "in-storage > in-repair", "in-storage > disposed",
  "in-repair > in-use", "in-repair > in-storage", "in-repair > disposed",
]));

test("Naive's own code proposes a lease and registers an item somebody holds or nobody does, and nothing further along", () => {
  for (const [kind, state, then] of [
    ["lease", "proposed", "pass"], ["lease", "active", "hold"],
    ["lease", "ended", "pass"], // proposed and dropped in one write, both of which are its own to do
    ["fixed-asset", "in-use", "pass"], ["fixed-asset", "in-storage", "pass"], ["fixed-asset", "in-repair", "hold"], ["fixed-asset", "disposed", "hold"],
  ] as const) {
    assert.equal(ask(kind, null, at(kind, state), "code").then, then, `${kind} written ${state} at once by code`);
    assert.equal(ask(kind, null, at(kind, state), "agent").then, "hold", `${kind} written ${state} by an agent`);
    assert.equal(ask(kind, null, at(kind, state), "person").then, "pass", `${kind} written ${state} by a person`);
  }
});

test("the rent of a signed lease does not change under an agent's hand, and that of a proposed one may", () => {
  const was = { id: "l", status: "active", rent: { amount: 900, currency: "USD", cadence: "monthly" } };
  const now = { ...was, rent: { ...was.rent, amount: 1200 } };
  const answer = ask("lease", was, now, "agent");
  assert.equal(answer.then, "hold");
  assert.match("why" in answer ? answer.why : "", /change to rent waits for a person/);
  assert.equal(ask("lease", { ...was, status: "proposed" }, { ...now, status: "proposed" }, "agent").then, "pass");
});

test("a status the kind does not know is refused, on the record that stands and on the one being written", () => {
  assert.equal(ask("fixed-asset", { id: "a", status: "lost" }, at("fixed-asset", "in-use"), "person").then, "refuse");
  assert.equal(ask("fixed-asset", at("fixed-asset", "in-use"), { id: "a", status: "lost" }, "person").then, "refuse");
});

test("what the generators draft starts at a state Naive's own code may write", () => {
  const lease = draftLease({ kind: "coworking", counterparty: "The Yard", start: "2026-12-01", end: null, rent: { amount: 300, currency: "USD", cadence: "monthly" }, auto_renews: true, notice_days: 30, personal_guarantee: false });
  const item = (custodian: string | null) => draftAsset({ name: "Laptop", category: "computer", holds_data: true, custodian, acquired: "2026-12-01", cost: 1500, currency: "USD", ownership: "owned" });
  const held = item("founder"), shelved = item(null);
  assert.deepEqual([lease.draft?.status, held.draft?.status, shelved.draft?.status], ["proposed", "in-use", "in-storage"]);
  assert.deepEqual([lease.ok, held.ok, shelved.ok], [true, true, true]);
  assert.equal(ask("lease", null, lease.draft, "code").then, "pass");
  for (const d of [held.draft, shelved.draft]) assert.equal(ask("fixed-asset", null, d, "code").then, "pass");
});
