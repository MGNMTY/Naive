// The obligation (APQC 11.2.2): every move it may make, written out here by hand, and every pair of states it may not.
// The router's side, two people at once and a process that dies halfway are in interfaces/tests/obligations-door-test.ts.
//
//   node packages/naive/src/engine/kinds/obligations-kinds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { draft } from "../generators/obligation.ts";
import { ask, at, holds } from "./every-pair.ts";

test("a person says a duty was met or does not apply, and Naive may say its date was missed or came round", () => holds("obligation", [
  "upcoming > met", "upcoming > missed!", "upcoming > not-applicable",
  "missed > met", "missed > not-applicable",
  "met > upcoming!",
  "not-applicable > upcoming",
]));

test("Naive's own code puts a duty on the calendar, already missed when its date has passed, and never as met", () => {
  for (const [state, then] of [["upcoming", "pass"], ["missed", "pass"], ["met", "hold"], ["not-applicable", "hold"]] as const) {
    assert.equal(ask("obligation", null, at("obligation", state), "code").then, then, `written ${state} at once by code`);
    assert.equal(ask("obligation", null, at("obligation", state), "agent").then, "hold", `written ${state} by an agent`);
    assert.equal(ask("obligation", null, at("obligation", state), "person").then, "pass", `written ${state} by a person`);
  }
});

test("the proof a person gave stays as they gave it: an agent's change to it waits", () => {
  const was = { id: "o", status: "met", evidence: "receipt-1" };
  const answer = ask("obligation", was, { ...was, evidence: "receipt-2" }, "agent");
  assert.equal(answer.then, "hold");
  assert.match("why" in answer ? answer.why : "", /change to evidence waits for a person/);
});

test("a status the kind does not know is refused, on the record that stands and on the one being written", () => {
  assert.equal(ask("obligation", { id: "o", status: "done" }, at("obligation", "met"), "person").then, "refuse");
  assert.equal(ask("obligation", at("obligation", "upcoming"), { id: "o", status: "done" }, "person").then, "refuse");
});

test("what the generator drafts starts at a state Naive's own code may write", () => {
  const o = draft({ title: "Annual report", kind: "report", authority: "The state", basis: "The state's code", recurrence: "annual", due_date: "2027-03-01", prep_days: 5, owner: "founder" });
  assert.deepEqual([o.ok, o.draft?.status], [true, "upcoming"]);
  assert.equal(ask("obligation", null, o.draft, "code").then, "pass");
});
