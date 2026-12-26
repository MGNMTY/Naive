// The element slot kind (EE-302, B1): only the judge proposes, a proposal never lands over a choice, only a person
// declares, clears or confirms, a proof verifies only a declared value below level 1, and a proof that stops holding
// never takes back a person's confirmation. Each guard here is one the TLC model
// (docs/master/B1-levels-0-to-6/models/element-slot) breaks without.
import { test } from "node:test";
import assert from "node:assert/strict";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { REGISTERED } from "./index.ts";
import { EVENTS, STATUSES, transition, type By, type SlotState } from "./element-slot.ts";

const at = (s: SlotState, method: "producer" | "person" | null = null) => ({ s, data: { source: null, method } });
const proposal = { source: "model: verb from APQC's name", p: 0.8 };

test("the table breaks no rule of the machine", () => {
  assert.ok(REGISTERED.has("element-slot" as never));
  assert.deepEqual(kindProblems(REGISTERED).filter((p) => p.startsWith("element-slot")), []);
});

test("only the judge proposes with a source, and a proposal never lands over a declared or verified value", () => {
  const ok = transition(at("absent"), "propose", "judge" as By, proposal);
  assert.equal(ok.refused, null);
  assert.equal(ok.held, false);
  assert.equal(ok.to.s, "proposed");
  assert.equal(ok.to.data.source, proposal.source);

  assert.equal(transition(at("absent"), "propose", "judge" as By, { source: " ", p: null }).refused?.rule, "guard");
  for (const s of ["declared", "verified"] as const) {
    assert.equal(transition(at(s), "propose", "judge" as By, proposal).refused?.rule, "no-row");
  }
});

test("non-judge actors cannot propose a slot value", () => {
  for (const by of ["agent", "person", "evidence"] as const) {
    const res = transition(at("absent"), "propose", by, proposal);
    assert.equal(res.held, false);
    assert.equal(res.to.s, "absent");
    assert.equal(res.refused?.rule, "authority");
  }
});

test("only a person declares or clears: an agent's is held for a person", () => {
  for (const [from, event] of [["proposed", "declare"], ["declared", "clear"]] as const) {
    const agent = transition(at(from), event, "agent");
    assert.equal(agent.held, true);
    assert.equal(agent.to.s, from);
    assert.equal(transition(at(from), event, "person").refused, null);
  }
});

test("a proof verifies a declared value below level 1 and never a proposal", () => {
  assert.equal(transition(at("declared"), "prove", "evidence", { method: "producer", level: 3 }).to.s, "verified");
  assert.equal(transition(at("proposed"), "prove", "evidence", { method: "producer", level: 3 }).refused?.rule, "no-row");
  const contract = transition(at("declared"), "prove", "evidence", { method: "producer", level: 1 });
  assert.equal(contract.to.s, "declared");
  assert.match(contract.refused?.why ?? "", /level 1 contract/);
  assert.equal(transition(at("declared"), "prove", "evidence", { method: "person", level: 3 }).refused?.rule, "guard");
});

test("a proof that does not say its level is refused, because it may be the level 1 contract's", () => {
  for (const level of [undefined, null, "1", "3", 1.5, Number.NaN]) for (const from of ["declared", "verified"] as const) {
    const out = transition(at(from), "prove", "evidence", { method: "producer", ...(level === undefined ? {} : { level }) });
    assert.equal(out.refused?.rule, "guard", `level ${String(level)}`);
    assert.match(out.refused?.why ?? "", /names the element's level/);
    assert.deepEqual(out.to, at(from));
  }
});

test("only a person confirms, and only the evidence reader proves", () => {
  assert.equal(transition(at("declared"), "confirm", "agent").refused?.rule, "authority");
  assert.equal(transition(at("declared"), "confirm", "person").to.data.method, "person");
  assert.equal(transition(at("declared"), "prove", "person", { method: "producer", level: 3 }).refused?.rule, "authority");
});

test("a proof that stops holding takes back its own verification, never a person's", () => {
  assert.equal(transition(at("verified", "producer"), "proof-fails", "evidence").to.s, "declared");
  assert.equal(transition(at("verified", "person"), "proof-fails", "evidence").refused?.rule, "guard");
});

test("the machine is total over every state, event and actor", () => {
  for (const s of STATUSES) for (const e of EVENTS) for (const by of ["agent", "person", "evidence", "judge"] as readonly By[]) {
    const r = transition(at(s), e, by, { ...proposal, method: "producer", level: 3 });
    assert.ok(STATUSES.includes(r.to.s));
    if (r.refused || r.held) assert.equal(r.to.s, s);
  }
});
