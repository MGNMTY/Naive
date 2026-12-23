// Content a person approved changes only by a person (models/content-change), and every kind's own table says where.
import assert from "node:assert/strict";
import test from "node:test";
import { changeOf, settledStates } from "./content-change.ts";
import type { FieldPath, MachineTable } from "../machine/machine.ts";

type Table = Pick<MachineTable, "states" | "events" | "moves">;
const event = (kind: string, who: "anyone" | "person" | "party") => ({ kind, class: "act" as const, by: who === "party" ? { who, field: "parties[]" as FieldPath } : { who }, agent: "hold" as const, refuse_rule: null, overridable: false, why: "" });
const move = (from: string, on: string, to: string) => ({ from, on, to, when: [] });
const state = (s: string, absorbing = false) => ({ s, stage: "active" as MachineTable["states"][number]["stage"], absorbing });
const payment: Table = {
  states: [state("absent"), state("draft"), state("approved"), state("sending"), state("paid", true)],
  events: [event("propose", "anyone"), event("approve", "person"), event("send", "anyone"), event("settle", "anyone"), event("return", "person")],
  moves: [move("absent", "propose", "draft"), move("draft", "approve", "approved"), move("approved", "send", "sending"), move("sending", "settle", "paid"), move("approved", "return", "draft")],
};
const agent = { kind: "agent" } as const, person = { kind: "person" } as const;

test("a write that keeps the state cannot change approved content (models/content-change, keepstate)", () => {
  assert.deepEqual(changeOf(payment, "absent", ["approved"], agent), { then: "hold", event: "revise" });
  assert.deepEqual(changeOf(payment, "absent", ["approved"], person), { then: "pass", event: "revise" });
});

test("a move anyone may make carries no change to approved content (models/content-change, carried)", () => {
  // approved to sending is anyone's move, and the change beside it is judged from approved.
  assert.equal(changeOf(payment, "absent", ["approved"], agent).then, "hold");
  // what follows an approval stays settled
  assert.deepEqual([...settledStates(payment, "absent")], ["approved", "sending", "paid"]);
  assert.equal(changeOf(payment, "absent", ["sending"], agent).then, "hold");
});

test("a draft stays anyone's to change, also after a person returned it", () => {
  assert.deepEqual(changeOf(payment, "absent", ["draft"], agent), { then: "pass", event: "amend" });
});

test("what named parties agreed to is no one person's to change, and what a person alone approved still is (models/agreed-together, lone)", () => {
  const pact: Table = {
    states: [state("absent"), state("offered"), state("in_force"), state("noted")],
    events: [event("propose", "person"), event("consent", "party"), event("note", "person")],
    moves: [move("absent", "propose", "offered"), move("offered", "consent", "in_force"), move("in_force", "note", "noted"), move("offered", "note", "offered")],
  };
  for (const who of [person, agent]) for (const s of ["in_force", "noted"]) assert.deepEqual(changeOf(pact, "absent", [s], who), { then: "refuse", rule: "frozen" });
  assert.deepEqual(changeOf(pact, "absent", ["offered"], person), { then: "pass", event: "revise" });
  // A second way there that asks no party leaves the content a person's.
  const open = { ...pact, moves: [...pact.moves, move("offered", "note", "in_force")] };
  assert.deepEqual(changeOf(open, "absent", ["in_force"], person), { then: "pass", event: "revise" });
});

test("nobody changes what an absorbing state says", () => {
  assert.deepEqual(changeOf(payment, "absent", ["paid"], person), { then: "refuse", rule: "no-row" });
});

// Two reviews run side by side inside `review`. Each ends in a final state, and the end of both approves the plan.
const nested = (law: "anyone" | "person"): Table => {
  const at = (s: string, shape: NonNullable<Table["states"][number]["nested"]>) => ({ ...state(s), nested: shape });
  return {
    states: [state("draft"), at("review", { type: "parallel" }), at("cost", { type: "compound", parent: "review", initial: "counting" }), at("counting", { parent: "cost" }), at("counted", { type: "final", parent: "cost" }),
      at("law", { type: "compound", parent: "review", initial: "reading" }), at("reading", { parent: "law" }), at("cleared", { type: "final", parent: "law" }), state("agreed")],
    events: [event("submit", "anyone"), event("count", "anyone"), event("clear", law)],
    moves: [move("draft", "submit", "review"), move("counting", "count", "counted"), move("reading", "clear", "cleared"), move("review", "done.review", "agreed")],
  };
};

test("in a kind with nested states a person's approval of one region settles that region and what its end leads to", () => {
  assert.deepEqual([...settledStates(nested("person"), "draft")], ["cleared", "agreed"]);
  assert.deepEqual([...settledStates(nested("anyone"), "draft")], []);
  const reading = ["review", "cost", "counting", "law", "reading"], cleared = ["review", "cost", "counting", "law", "cleared"];
  assert.equal(changeOf(nested("person"), "draft", reading, agent).then, "pass");
  assert.equal(changeOf(nested("person"), "draft", cleared, agent).then, "hold");
});

test("a move straight into an inner state opens the states around it", () => {
  const straight = { ...nested("anyone"), moves: [move("draft", "submit", "counted")] };
  assert.ok(!settledStates(straight, "draft").has("cost"));
});
