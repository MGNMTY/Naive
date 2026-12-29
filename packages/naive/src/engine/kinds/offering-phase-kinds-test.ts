// The phase of one offering (APQC 2.1): every move it may make, written out here by hand, and every pair of phases it
// may not. The router's side, two people at once and a process that dies halfway are in
// interfaces/tests/offering-phase-door-test.ts.
//
//   node packages/naive/src/engine/kinds/offering-phase-kinds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { ask, at, holds } from "./every-pair.ts";
import { BLOCKS } from "./blocks.ts";
import { PHASE_IDS as PHASES } from "./phase.ts";

test("a person moves an offering one phase at a time, forward or back", () => holds("product", [
  "discovery > validation", "validation > beachhead", "beachhead > scale", "scale > platform",
  "validation > discovery", "beachhead > validation", "scale > beachhead", "platform > scale",
]));

test("an offering's phases are the business's phases, in the same order", () => {
  assert.deepEqual(Object.keys(BLOCKS.find((b) => b.kind === "product")?.states ?? {}), [...PHASES]);
});

test("a person or Naive's own code adds an offering in Discovery, an agent's waits, and only a person may write one where it already stands", () => {
  for (const phase of PHASES) {
    assert.equal(ask("product", null, at("product", phase), "code").then, phase === "discovery" ? "pass" : "hold", `written in ${phase} at once by code`);
    assert.equal(ask("product", null, at("product", phase), "agent").then, "hold", `written in ${phase} by an agent`);
    assert.equal(ask("product", null, at("product", phase), "person").then, "pass", `written in ${phase} by a person`);
  }
});

test("an offering with no phase is in Discovery, so its first move is to Validation", () => {
  const none = { id: "p", name: "Coaching" };
  assert.equal(ask("product", none, { ...none, phase: "validation" }, "person").then, "pass");
  assert.equal(ask("product", none, { ...none, phase: "beachhead" }, "person").then, "refuse");
});

test("Naive's own code still changes an offering's other fields in every phase", () => {
  for (const phase of PHASES) assert.equal(ask("product", at("product", phase), { ...at("product", phase), description: "What it is now" }, "code").then, "pass", phase);
});

test("an agent's change to what an offering says waits for a person in every phase", () => {
  for (const phase of PHASES) assert.equal(ask("product", at("product", phase), { ...at("product", phase), description: "What it is now" }, "agent").then, "hold", phase);
});

test("a phase nobody knows is refused, on the record that stands and on the one being written", () => {
  assert.equal(ask("product", { id: "p", phase: "growth" }, at("product", "scale"), "person").then, "refuse");
  assert.equal(ask("product", at("product", "discovery"), { id: "p", phase: "growth" }, "person").then, "refuse");
});
