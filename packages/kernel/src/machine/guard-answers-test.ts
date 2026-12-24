/**
 * What a step says about its guards, and what changes a node's content (EE-499, EE-500, EE-525). The line of an event
 * records which guards held and which one a person passed, replay reads those answers instead of asking again, and an
 * amended amount is the amount the next guard reads.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { answersFrom } from "./compare-append.ts";
import { guard, none } from "./kind-aspects.ts";
import {
  nodeId, replay, step, type Actor, type Effective, type EventSpec, type Instant, type KindId, type NodeId, type NodeKind, type NodeState,
  type Occurrence, type StepCtx,
} from "./machine.ts";

interface Payment { readonly amount: number; readonly note?: string }
type State = "none" | "draft" | "approved" | "paid";
const spec = (who: "anyone" | "person", more: Partial<EventSpec<unknown>> = {}): EventSpec<unknown> =>
  ({ class: "act", by: { who }, agent: "hold", refuse_rule: null, why: `${who} may`, parse: (value) => ({ ok: true, value }), ...more });

let asked: string[] = [];
const payment: NodeKind<State, Payment, Record<string, unknown>> = {
  id: "payment" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { none: { stage: "absent" }, draft: { stage: "proposed", timers: [{ timer: "expires", fires: "drop", due: () => "2026-12-30T00:00:00Z" as Instant }] }, approved: { stage: "open" }, paid: { stage: "done", absorbing: true } },
  initial: { s: "none", data: { amount: 0 } },
  events: { propose: spec("anyone"), approve: spec("person", { overridable: true }), pay: spec("person"), drop: spec("anyone") },
  moves: [
    { from: "none", on: "propose", to: "draft" },
    { from: "draft", on: "approve", to: "approved", when: ["small", "budget-open"] },
    { from: "approved", on: "pay", to: "paid" },
    { from: "draft", on: "drop", to: "none" },
  ],
  guards: {
    small: guard({}, (c) => { asked.push("small"); return c.state.data.amount <= 100 ? null : `the amount ${c.state.data.amount} is over 100`; }),
    "budget-open": guard({ edges: ["requires"] }, (c) => { asked.push("budget-open"); return c.depends("requires").every((b) => b.stage === "open") && c.depends("requires").length > 0 ? null : "the budget is not open"; }),
  },
  reduce: (data, e) => (e.kind === "propose" ? e.payload as Payment : e.kind === "approve" ? { ...data, note: "approved" } : data),
};

const ANN: Actor = { kind: "person", id: "ann", verified: true };
const BOT: Actor = { kind: "agent", id: "bot", session: null };
const AT = "2026-12-23T00:00:00Z" as Instant;
const node = nodeId("payment" as KindId, "p1");
const budget = (stage: Effective["stage"]): Effective => ({ id: "budget/b" as NodeId, own: { s: stage, data: null, causes: [] }, stage, causes: [], standing: "sound", level: null, capped_by: [] });
const ctx = (over: Partial<StepCtx> = {}): StepCtx => ({ actor: ANN, at: AT, depends: () => [budget("open")], override: null, party: () => false, admitted: false, ...over });
const draft = (amount: number): NodeState<State, Payment> => ({ s: "draft", data: { amount }, causes: [] });
const approve = { kind: "approve", payload: {} } as const;

test("a moved event says which guards held, and a refused one which failed", () => {
  assert.deepEqual(step(payment, draft(5), approve, ctx()).guards, { held: ["budget-open", "small"], failed: [] });
  const no = step(payment, draft(500), approve, ctx({ depends: () => [] }));
  assert.equal(no.refused?.rule, "guard");
  assert.deepEqual(no.guards, { held: [], failed: ["budget-open", "small"] }, "both, not only the first one met");
  assert.deepEqual(step(payment, draft(5), approve, ctx({ actor: BOT })).guards, { held: ["budget-open", "small"], failed: [] }, "a held event too");
});

test("a person passes the guard they name, and another failed guard still refuses", () => {
  const passes = { override: "the supplier needs it today", passes: ["small"] };
  const one = step(payment, draft(500), approve, ctx(passes));
  assert.equal(one.to.s, "approved");
  assert.deepEqual(one.guards, { held: ["budget-open"], failed: ["small"] });
  const two = step(payment, draft(500), approve, ctx({ ...passes, depends: () => [] }));
  assert.equal(two.refused?.why, "the budget is not open");
  assert.equal(step(payment, draft(500), approve, ctx({ ...passes, actor: BOT })).moved, false, "an agent passes none");
  assert.equal(step(payment, draft(500), approve, ctx({ ...passes, override: null })).moved, false, "nor does a person with no reason");
});

test("replay takes the answers from the line, asks no guard, and still reduces", () => {
  const line = (kind: string, payload: unknown, more: Partial<Occurrence> = {}): Occurrence => ({ node, kind, payload, actor: ANN, at: AT, override: null, ...more });
  const recorded = answersFrom({ guardsHeld: ["budget-open"], overridden: [{ guard: "small", reason: "today" }], timers: [] });
  asked = [];
  const got = replay(payment, [line("propose", { amount: 500 }), line("approve", {}, { guards: recorded })], AT);
  assert.deepEqual([got.state.s, got.state.data, got.anomalies], ["approved", { amount: 500, note: "approved" }, []]);
  assert.deepEqual(asked, []);
  const without = replay(payment, [line("propose", { amount: 5 }), line("approve", {})], AT);
  assert.equal(without.state.s, "draft", "asked again in replay, the guard sees no budget, which is the fault the answers prevent");
  const none = replay(payment, [line("propose", { amount: 5 }), line("approve", {}, { guards: () => false })], AT);
  assert.equal(none.anomalies[0]?.refusal.rule, "guard", "a line whose guards did not hold does not move");
});

test("an amend changes what the next guard reads, and leaves the state, the causes and the timers", () => {
  const proposed = step(payment, { s: "none", data: { amount: 0 }, causes: [] }, { kind: "propose", payload: { amount: 5, note: "chairs" } }, ctx()).to;
  assert.equal(proposed.waiting?.length, 1);
  for (const kind of ["amend", "revise"]) {
    const out = step(payment, proposed, { kind, payload: { set: { amount: 500 }, removed: ["note"] } }, ctx());
    assert.deepEqual(out.to, { ...proposed, data: { amount: 500 } });
    assert.equal(step(payment, out.to, approve, ctx()).refused?.why, "the amount 500 is over 100");
  }
});

test("an amend is refused where there is no node, where nothing may change, and when it says no change", () => {
  const change = { kind: "amend", payload: { set: { amount: 1 }, removed: [] } };
  assert.equal(step(payment, { s: "none", data: { amount: 0 }, causes: [] }, change, ctx()).refused?.rule, "no-row");
  assert.equal(step(payment, { s: "paid", data: { amount: 5 }, causes: [] }, change, ctx()).refused?.rule, "no-row");
  assert.equal(step(payment, draft(5), { kind: "amend", payload: { amount: 1 } }, ctx()).refused?.rule, "no-event");
  const own: typeof payment = { ...payment, events: { ...payment.events, amend: spec("person") }, moves: [...payment.moves, { from: "draft", on: "amend", to: "same" }] };
  assert.equal(step(own, draft(5), change, ctx({ actor: BOT })).held, true, "a kind's own amend keeps its own rule");
});

test("a done event's guard sees no dependency, live or in replay, because no line records its answer", () => {
  type N = "work" | "doing" | "finished" | "shipped";
  let saw = -1;
  const nested: NodeKind<N, null, Record<string, unknown>> = {
    id: "nested" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
    states: { work: { stage: "open", type: "compound", initial: "doing" }, doing: { stage: "open", parent: "work" }, finished: { stage: "open", parent: "work", type: "final" }, shipped: { stage: "done" } },
    initial: { s: "work", data: null }, events: { finish: spec("anyone") },
    moves: [{ from: "doing", on: "finish", to: "finished" }], done: [{ from: "work", on: "done.work", to: "shipped", when: ["looked"] }],
    guards: { looked: guard({ edges: ["requires"] }, (c) => { saw = c.depends("requires").length; return null; }) },
  };
  const start = { s: "work", data: null, causes: [], cfg: { active: ["work", "doing"], history: {} } } as NodeState<N, null>;
  const out = step(nested, start, { kind: "finish", payload: {} }, ctx());
  assert.deepEqual([out.to.s, saw, out.guards], ["shipped", 0, { held: [], failed: [] }]);
});
