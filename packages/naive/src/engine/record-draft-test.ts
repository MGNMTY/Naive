// Which records are in draft, what a draft may lack and what stops one leaving draft (record-draft.ts, EE-492; B7,
// docs/master/B7-ownership-and-master-records/record-draft.md).
//
//   node packages/naive/src/engine/record-draft-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDraft, draftStates, inDraft, leaveDraftProblem, proposedStates } from "./record-draft.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { Policy } from "../records/types/policy.record.ts";

const states = draftStates();
const schema = "policy.schema.json";
const draft = { id: "refunds", title: "Refunds", status: "draft" };
const whole = {
  ...draft, topic: "pricing", purpose: "Say when money goes back", scope: "Every sale", owner: "founder",
  rules: [{ id: "window", text: "A refund is given within 30 days" }], effective_from: "2027-01-01", review_date: "2028-01-01",
};

test("the draft states of a kind are the ones at the stage proposed, whatever their word", () => {
  assert.deepEqual(proposedStates({ absent: { stage: "absent" }, idea: { stage: "proposed" }, plan: { stage: "proposed" }, live: { stage: "open" }, over: { stage: "gone" } }), ["idea", "plan"]);
  assert.deepEqual(states.get(Policy.id), ["draft"]);
  assert.deepEqual(states.get(Goal.id), ["proposed"]);
});
test("a record is in draft when it writes such a state", () => {
  assert.equal(inDraft(states.get(Policy.id), draft), true);
  assert.equal(inDraft(states.get(Goal.id), { id: "g", status: "proposed" }), true);
  assert.equal(inDraft(states.get(Policy.id), { ...draft, status: "in-review" }), false);
  assert.equal(inDraft(states.get(Policy.id), { ...draft, status: "approved" }), false);
});
test("a record that claims nothing is not in draft: no status, no kind, or no object", () => {
  const { status: _status, ...silent } = draft;
  assert.equal(inDraft(states.get(Policy.id), draft) && !inDraft(states.get(Policy.id), silent), true);
  assert.equal(inDraft(undefined, draft), false);
  for (const x of [null, "draft", ["draft"]]) assert.equal(inDraft(states.get(Policy.id), x), false);
});
test("a decision is never in draft, whatever state it claims", () => {
  assert.deepEqual(states.get(DecisionRecord.id), []);
  for (const status of ["open", "decided", "deferred", "draft"]) assert.equal(inDraft(states.get(DecisionRecord.id), { id: "d", status }), false);
});
test("a draft keeps its id: without one it fails, and the other fields are still listed", () => {
  const { id: _id, ...nameless } = draft;
  const r = checkDraft(schema, nameless);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /'id' is a required property/);
  assert.ok(r.to_fill.includes("rules") && !r.to_fill.includes("id"), r.to_fill.join(", "));
  assert.equal(checkDraft(schema, draft).status, 0);
});
test("leaving draft with fields missing is refused and names each field", () => {
  const { rules: _rules, owner: _owner, ...most } = whole;
  for (const status of ["in-review", "approved"]) assert.match(leaveDraftProblem(schema, states.get(Policy.id), draft, { ...most, status }) ?? "", /still to fill: owner, rules$/);
});
test("nothing stops a complete record leaving draft, a draft staying one, or a record that was never in draft", () => {
  const held = states.get(Policy.id);
  assert.notEqual(leaveDraftProblem(schema, held, draft, { ...draft, status: "approved" }), null);
  assert.equal(leaveDraftProblem(schema, held, draft, { ...whole, status: "approved" }), null);
  assert.equal(leaveDraftProblem(schema, held, draft, { ...draft, title: "Refunds and returns" }), null);
  assert.equal(leaveDraftProblem(schema, held, { ...whole, status: "approved" }, { ...draft, status: "approved" }), null);
  assert.equal(leaveDraftProblem(schema, held, null, { ...draft, status: "approved" }), null);
});
