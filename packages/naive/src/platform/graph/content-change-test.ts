// Content a person approved changes only by a person (models/content-change), and every kind's own table says where.
import assert from "node:assert/strict";
import test from "node:test";
import { changeOf, settledStates } from "./content-change.ts";
import type { MachineTable } from "../../../../kernel/src/machine/machine.ts";

type Table = Pick<MachineTable, "states" | "events" | "moves">;
const event = (kind: string, who: "anyone" | "person") => ({ kind, class: "act" as const, by: { who }, agent: "hold" as const, refuse_rule: null, overridable: false, why: "" });
const move = (from: string, on: string, to: string) => ({ from, on, to, when: [] });
const state = (s: string, absorbing = false) => ({ s, stage: "active" as MachineTable["states"][number]["stage"], absorbing });
const payment: Table = {
  states: [state("absent"), state("draft"), state("approved"), state("sending"), state("paid", true)],
  events: [event("propose", "anyone"), event("approve", "person"), event("send", "anyone"), event("settle", "anyone"), event("return", "person")],
  moves: [move("absent", "propose", "draft"), move("draft", "approve", "approved"), move("approved", "send", "sending"), move("sending", "settle", "paid"), move("approved", "return", "draft")],
};
const agent = { kind: "agent" } as const, person = { kind: "person" } as const;

test("a write that keeps the state cannot change approved content (models/content-change, keepstate)", () => {
  assert.deepEqual(changeOf(payment, "absent", "approved", agent), { then: "hold", event: "revise" });
  assert.deepEqual(changeOf(payment, "absent", "approved", person), { then: "pass", event: "revise" });
});

test("a move anyone may make carries no change to approved content (models/content-change, carried)", () => {
  // approved to sending is anyone's move, and the change beside it is judged from approved.
  assert.equal(changeOf(payment, "absent", "approved", agent).then, "hold");
  // what follows an approval stays settled
  assert.deepEqual([...settledStates(payment, "absent")], ["approved", "sending", "paid"]);
  assert.equal(changeOf(payment, "absent", "sending", agent).then, "hold");
});

test("a draft stays anyone's to change, also after a person returned it", () => {
  assert.deepEqual(changeOf(payment, "absent", "draft", agent), { then: "pass", event: "amend" });
});

test("nobody changes what an absorbing state says", () => {
  assert.deepEqual(changeOf(payment, "absent", "paid", person), { then: "refuse", rule: "no-row" });
});
