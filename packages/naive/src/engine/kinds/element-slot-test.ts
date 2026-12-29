// The element slot kind (EE-302, B1): only the judge proposes, a proposal never lands over a choice, only a person
// declares, clears or confirms, a proof verifies only a declared value below level 1, and a proof that stops holding
// never takes back a person's confirmation. Each guard here is one the TLC model
// (docs/master/B1-levels-0-to-6/models/element-slot) breaks without.
import { test } from "node:test";
import assert from "node:assert/strict";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { REGISTERED } from "./index.ts";
import type { Actor, Effective, Instant } from "../../../../statechart/src/machine.ts";
import { element } from "./element.ts";
import { EVENTS, STATUSES, slotNode, transition, transitionActor, type By, type SlotData, type SlotState } from "./element-slot.ts";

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

type Slot = { readonly s: SlotState; readonly data: SlotData };
const ACTORS: readonly Actor[] = [
  { kind: "person", id: "torian", verified: true },
  { kind: "agent", id: "strategy-agent", session: null },
  { kind: "worker", id: "w1", role: "strategy-agent", token: null },
  { kind: "system", id: "naive:judge" },
  { kind: "system", id: "naive:evidence" },
  { kind: "system", id: "clock" },
];
const EMPTY: Slot = { s: "absent", data: { source: null, method: null } };

/** Every slot any order of events by any actor reaches from a hole, each with the kind of actor whose value it holds. */
const reached = (): readonly { readonly slot: Slot; readonly valueBy: Actor["kind"] | null }[] => {
  const seen = new Map([[JSON.stringify([EMPTY, null]), { slot: EMPTY, valueBy: null as Actor["kind"] | null }]]);
  for (const { slot, valueBy } of seen.values()) for (const event of EVENTS) for (const actor of ACTORS) {
    const out = transitionActor(slot, event, actor, { ...proposal, method: "producer", level: 3 });
    if (out.refused || out.held) continue;
    const next = { slot: out.to, valueBy: event === "propose" || event === "declare" ? actor.kind : event === "clear" ? null : valueBy };
    seen.set(JSON.stringify([next.slot, next.valueBy]), next);
  }
  return [...seen.values()];
};

test("DeclaredByPerson: whatever the order of events, a declared or verified slot holds a value a person declared", () => {
  const all = reached();
  assert.deepEqual([...new Set(all.map((x) => x.slot.s))].sort(), ["absent", "declared", "proposed", "verified"]);
  assert.deepEqual(all.filter((x) => ["declared", "verified"].includes(x.slot.s) && x.valueBy !== "person"), []);
  assert.deepEqual([...new Set(all.filter((x) => x.slot.s === "proposed").map((x) => x.valueBy))], ["system"]);
});

test("DeclaredByPerson: an agent's and a worker's declaration waits for a person, and the same one by a person lands", () => {
  for (const from of STATUSES) for (const actor of ACTORS) {
    const out = transitionActor(at(from), "declare", actor);
    assert.equal(out.to.s, actor.kind === "person" ? "declared" : from, `${actor.kind} from ${from}`);
    assert.equal(out.held, actor.kind !== "person");
  }
});

/** An element's state over these slots, as the element kind derives it from its slot nodes. */
const elementOver = (...slots: readonly Slot[]): string => {
  const nodes = slots.map((x, i): Effective => ({ id: slotNode("9.1.1", `slot-${i}`), own: { ...x, causes: [] }, stage: "open", causes: [], standing: "sound", level: null, capped_by: [] }));
  return element.derive((edge) => (edge === "contains" ? nodes : []), "" as Instant).s;
};

test("ElementVerifiedOnlyWhenAll: over every two slots events can reach, the element is verified when both are and never else", () => {
  const slots = reached().map((x) => x.slot);
  for (const a of slots) for (const b of slots) {
    assert.equal(elementOver(a, b) === "verified", a.s === "verified" && b.s === "verified", `${a.s} and ${b.s}`);
  }
});

test("ElementHoleWhenAnyAbsent: over every two slots events can reach, the element is a hole when one is absent and never else", () => {
  const slots = reached().map((x) => x.slot);
  for (const a of slots) for (const b of slots) {
    assert.equal(elementOver(a, b) === "hole", a.s === "absent" || b.s === "absent", `${a.s} and ${b.s}`);
  }
});

test("ElementVerifiedOnlyWhenAll and ElementHoleWhenAnyAbsent: one slot's proof failing or its value cleared takes the element back", () => {
  const verified = transition(transition(EMPTY, "declare", "person").to, "prove", "evidence", { method: "producer", level: 3 }).to;
  assert.equal(elementOver(verified, verified), "verified");
  assert.equal(elementOver(verified, transition(verified, "proof-fails", "evidence").to), "declared");
  assert.equal(elementOver(verified, transition(verified, "clear", "person").to), "hole");
});
