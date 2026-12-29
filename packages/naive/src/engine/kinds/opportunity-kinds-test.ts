// The sales opportunity (APQC 3.5): every move it may make along its pipeline, written out here by hand, and every pair
// of stages it may not. The router's side, two people at once and a process that dies halfway are in
// interfaces/tests/opportunity-door-test.ts.
//
//   node packages/naive/src/engine/kinds/opportunity-kinds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { draft } from "../generators/opportunity.ts";
import { ask, at, holds } from "./every-pair.ts";

test("Naive may qualify a lead, and a person proposes, negotiates, wins and loses", () => holds("opportunity", [
  "lead > qualified!", "lead > lost",
  "qualified > proposal", "qualified > lost",
  "proposal > negotiation", "proposal > won", "proposal > lost",
  "negotiation > proposal", "negotiation > won", "negotiation > lost",
]));

test("Naive's own code captures a lead, qualified at once when it is, and goes no further", () => {
  for (const [stage, then] of [["lead", "pass"], ["qualified", "pass"], ["proposal", "hold"], ["won", "hold"], ["lost", "hold"]] as const) {
    assert.equal(ask("opportunity", null, at("opportunity", stage), "code").then, then, `written ${stage} at once by code`);
    assert.equal(ask("opportunity", null, at("opportunity", stage), "agent").then, "hold", `written ${stage} by an agent`);
    assert.equal(ask("opportunity", null, at("opportunity", stage), "person").then, "pass", `written ${stage} by a person`);
  }
});

test("what a won sale is worth does not change under an agent's hand", () => {
  const was = { id: "o", pipeline_stage: "won", value: { amount: 900, currency: "USD", cadence: "one-time" } };
  const answer = ask("opportunity", was, { ...was, value: { ...was.value, amount: 9000 } }, "agent");
  assert.equal(answer.then, "hold");
  assert.match("why" in answer ? answer.why : "", /change to value waits for a person/);
});

test("a stage the kind does not know is refused, on the record that stands and on the one being written", () => {
  assert.equal(ask("opportunity", { id: "o", pipeline_stage: "demo" }, at("opportunity", "won"), "person").then, "refuse");
  assert.equal(ask("opportunity", at("opportunity", "lead"), { id: "o", pipeline_stage: "demo" }, "person").then, "refuse");
});

test("what the generator drafts starts at a stage Naive's own code may write", () => {
  const o = draft({ title: "Coaching for Acme", source: "inbound", created: "2026-12-20T10:00:00Z" });
  assert.deepEqual([o.ok, o.draft?.pipeline_stage], [true, "lead"]);
  assert.equal(ask("opportunity", null, o.draft, "code").then, "pass");
});
