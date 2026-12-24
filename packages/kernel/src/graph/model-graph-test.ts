/** The graph of an executable model (EE-188, EE-501): edges from each node's own state and from active relations, and nothing else. */
import assert from "node:assert/strict";
import test from "node:test";
import { Graph } from "effect";
import { none } from "../machine/kind-aspects.ts";
import {
  describe, kindProblems, nodeId, producer, replay, step, type Actor, type EdgeKind, type EventOf, type EventSpec, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind,
  type NodeState, type Occurrence, type RegisteredKind, type StepCtx, type Window,
} from "../machine/machine.ts";
import { edgeRules, type EdgeRules, type OwnView } from "../machine/propagate.ts";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";
import { downstream, edgesOf, effective, modelGraph, unproduced, upstream, type OwnStates } from "./model-graph.ts";
import { relation, type RelationData, type RelationEvents, type RelationState } from "./relation.ts";

const T = (n: number): Instant => `2026-12-${String(n).padStart(2, "0")}T00:00:00.000Z` as Instant;
const PERSON: Actor = { kind: "person", id: "ana", verified: true }, AGENT: Actor = { kind: "agent", id: "bot", session: null }, SYNC: Actor = { kind: "system", id: "sync" };
const open: EventSpec<unknown> = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone", parse: (value) => ({ ok: true, value }) };

/** An order that needs a payment, and a line that says which order it is part of. */
interface Order { readonly payment: NodeId | null }
const order: NodeKind<"open" | "void", Order, { cancel: unknown }> = {
  id: "order" as KindId, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), states: { open: { stage: "open" }, void: { stage: "gone", absorbing: true } }, initial: { s: "open", data: { payment: null } },
  events: { cancel: open }, moves: [{ from: "open", on: "cancel", to: "void" }],
  produces: producer(["requires"], ({ s, data }) => (s === "open" && data.payment ? [{ kind: "requires", on: data.payment, at: "payment" as FieldPath }] : [])),
};
const line: NodeKind<"there" | "cut", { readonly order: NodeId }, { cut: unknown }> = {
  id: "line" as KindId, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), states: { there: { stage: "done" }, cut: { stage: "absent", absorbing: true } }, initial: { s: "there", data: { order: nodeId("order" as KindId, "1") } },
  events: { cut: open }, moves: [{ from: "there", on: "cut", to: "cut" }],
  produces: producer(["contains"], ({ data }) => [{ kind: "contains", dependent: data.order, at: "order" as FieldPath }]),
};
const payment: NodeKind<"waiting" | "paid", null, { pay: unknown }> = {
  id: "payment" as KindId, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), states: { waiting: { stage: "open" }, paid: { stage: "done" } }, initial: { s: "waiting", data: null },
  events: { pay: open }, moves: [{ from: "waiting", on: "pay", to: "paid" }],
};
/** A model's kinds, with the kernel's own relation, as a registry holds them. */
const kindsOf = (...own: readonly unknown[]): ReadonlyMap<KindId, RegisteredKind> =>
  new Map([relation, ...own].map((k) => describe(k as Parameters<typeof describe>[0])).map((k) => [k.id, k]));
const kinds = kindsOf(order, line, payment);
const rules = edgeRules(KERNEL_WORDS);

const id = (kind: string, key: string): NodeId => nodeId(kind as KindId, key);
const O1 = id("order", "1"), O2 = id("order", "2"), P1 = id("payment", "1"), L1 = id("line", "1"), R1 = id("relation", "1");
const state = (s: string, data: unknown): NodeState<string, unknown> => ({ s, data, causes: [] });
const own = (nodes: Readonly<Record<string, NodeState<string, unknown>>>): readonly OwnView[] =>
  Object.entries(nodes).map(([n, o]) => ({ id: n as NodeId, own: o, stage: kinds.get(n.split("/")[0] as KindId)!.stageOf(o.s), level: null, version: null }));
const read = (nodes: Readonly<Record<string, NodeState<string, unknown>>>, on = T(20)) => effective({ own: own(nodes), kinds, rules, on });
const ends = (states: OwnStates): readonly string[] => edgesOf(kinds)(states).map((e) => `${e.dependent} ${e.kind} ${e.on}`);
const base = { [O1]: state("open", { payment: P1 }), [L1]: state("there", { order: O1 }), [P1]: state("waiting", null) };

const rel = (data: Partial<RelationData["related"] & object> = {}): RelationEvents["propose"] => ({ edge: "requires", dependent: O2, on: O1, valid: null, ...data });
const ctx = (actor: Actor): StepCtx => ({ actor, at: T(1), depends: () => [], override: null, party: () => false, admitted: false });
const does = (from: NodeState<RelationState, RelationData>, kind: keyof RelationEvents, payload: unknown, actor: Actor) => step(relation, from, { kind, payload } as EventOf<RelationEvents>, ctx(actor));
const absent: NodeState<RelationState, RelationData> = { ...relation.initial, causes: [] };

test("a node's own state gives its edges, whichever end the node is, and nothing is handed in", () => {
  assert.deepEqual(ends(new Map(Object.entries(base)) as unknown as OwnStates), ["order/1 contains line/1", "order/1 requires payment/1"]);
  const { graph, states } = read(base);
  assert.equal(Graph.nodeCount(graph.graph), 3);
  assert.deepEqual(states.get(O1)?.causes.map((c) => [c.kind, c.roots]), [["blocked", [P1]]]);
  assert.equal(read({ ...base, [P1]: state("paid", null) }).states.get(O1)?.standing, "sound");
});

test("an edge goes when the state that implied it goes, and a node nothing knows is a hole and not an error", () => {
  assert.deepEqual(ends(new Map([[O1, state("void", { payment: P1 })]])), []);
  const { graph, states } = read({ [O1]: state("open", { payment: P1 }) });
  assert.deepEqual([states.get(P1)?.stage, states.get(O1)?.standing, upstream(graph, O1)], ["absent", "down", [P1]]);
});

test("harm never changes an edge, so propagation settles where the model's unstratified path goes round (models/edges)", () => {
  const harmed = { ...state("open", { payment: P1 }), causes: [{ key: "blocked:x" as never, kind: "blocked" as const, about: "x", weight: "down" as const, roots: [] }] };
  assert.deepEqual(ends(new Map([[O1, harmed]])), ends(new Map([[O1, state("open", { payment: P1 })]])));
  const cycle = { [O1]: state("open", { payment: O2 }), [O2]: state("open", { payment: O1 }) };
  assert.deepEqual([...read(cycle).states.values()].map((s) => s.standing), ["down", "down"]);
});

test("a relation is an edge only while it is active and inside its window", () => {
  const at = (s: RelationState, valid: Window = null) => ({ ...base, [O2]: state("open", { payment: null }), [R1]: state(s, { related: rel({ valid }), observed: false }) });
  assert.equal(read(at("proposed")).states.get(O2)?.standing, "sound");
  assert.deepEqual(read(at("active")).states.get(O2)?.causes.map((c) => c.roots), [[O1, P1]], "its harm is the order's and the payment's behind it");
  assert.equal(read(at("retracted")).states.get(O2)?.standing, "sound");
  const window = { from: T(5), to: T(10) };
  assert.deepEqual([4, 5, 9, 10].map((n) => read(at("active", window), T(n)).states.get(O2)?.standing), ["sound", "down", "down", "sound"]);
});

test("a model may propose a relation, a person asserts it, and an agent's assert waits for a person", () => {
  const proposed = does(absent, "propose", rel(), AGENT).to;
  assert.equal(proposed.s, "proposed");
  assert.deepEqual([does(proposed, "assert", {}, AGENT).held, does(proposed, "assert", {}, PERSON).to.s], [true, "active"]);
  assert.equal(does(proposed, "reject", { why: "not so" }, PERSON).to.s, "retracted");
});

test("a connector ends the relation it reported and never one a person asserted", () => {
  const observed = does(absent, "observe", rel(), SYNC).to, asserted = does(does(absent, "propose", rel(), PERSON).to, "assert", {}, PERSON).to;
  assert.deepEqual([observed.s, does(absent, "observe", rel(), PERSON).refused?.rule], ["active", "authority"]);
  assert.equal(does(observed, "lose", { why: "gone there" }, SYNC).to.s, "retracted");
  assert.equal(does(asserted, "lose", { why: "gone there" }, SYNC).refused?.rule, "guard");
});

test("a relation's ends and word never change, and a person amends only when it held", () => {
  const active = does(does(absent, "propose", rel(), PERSON).to, "assert", {}, PERSON).to, valid = { from: T(1), to: T(3) };
  assert.deepEqual(does(active, "amend", { valid }, PERSON).to.data.related, rel({ valid }));
  assert.equal(does(active, "revise" as "amend", { set: { related: rel({ on: P1 }) }, removed: [] }, PERSON).refused?.rule, "no-event");
});

test("a relation that names no node, itself, or a window that ends before it begins does not parse", () => {
  const why = (raw: unknown): string => { const p = relation.events.propose.parse(raw); return p.ok === false ? p.why : "parsed"; };
  assert.equal(why(rel()), "parsed");
  assert.match(why(rel({ on: "nothing" as NodeId })), /node ids/);
  assert.match(why(rel({ on: O2 })), /itself/);
  assert.match(why(rel({ valid: { from: T(3), to: T(3) } })), /ends after it begins/);
  assert.match(why({ edge: "requires" }), /names its word/);
});

test("the same edge from a state and from a relation is one edge, and the graph is the same in any order", () => {
  const both = { ...base, [R1]: state("active", { related: rel({ dependent: O1, on: P1 }), observed: false }) };
  const states = new Map(Object.entries(both)) as unknown as OwnStates;
  assert.equal(ends(states).length, 2);
  const shuffled = new Map([...states].reverse());
  assert.deepEqual(edgesOf(kinds)(shuffled), edgesOf(kinds)(states));
  assert.deepEqual(Graph.toSnapshot(modelGraph([...shuffled.keys()], [...edgesOf(kinds)(states)].reverse()).graph), Graph.toSnapshot(modelGraph(states.keys(), edgesOf(kinds)(states)).graph));
});

test("downstream names every node harm can reach, however far", () => {
  const { graph } = read({ ...base, [O2]: state("open", { payment: O1 }) });
  assert.deepEqual(downstream(graph, P1), [O1, O2]);
  assert.deepEqual(downstream(graph, id("payment", "nobody")), []);
});

test("a relation's history replays to its state", () => {
  const at = (n: number, kind: string, payload: unknown, actor: Actor): Occurrence => ({ node: R1, kind, payload, actor, at: T(n), override: null });
  const out = replay(relation, [at(1, "propose", rel(), AGENT), at(2, "assert", {}, PERSON), at(3, "retract", { why: "it ended" }, PERSON)], T(9));
  assert.deepEqual([out.state.s, out.anomalies], ["retracted", []]);
});

test("a producer that uses an edge word no enabled product has is refused, with the kind and the word", () => {
  const stray = { ...payment, id: "stray" as KindId, produces: { edges: ["court:hears" as EdgeKind], of: () => [] } };
  assert.match(kindProblems(kindsOf(stray), KERNEL_WORDS).join("; "), /stray: what it produces uses the edge court:hears, which is not a word of its vocabulary/);
});

test("a producer is given a node's own state alone, so none can read harm (models/edges, unstratified.cfg)", () => {
  let seen: readonly string[] = [];
  const spy = { ...payment, id: "spy" as KindId, produces: { edges: [], of: (o: object) => { seen = Object.keys(o); return []; } } };
  edgesOf(kindsOf(spy))(new Map([[id("spy", "1"), { ...state("waiting", null), causes: [{ key: "x" as never, kind: "blocked", about: "x", weight: "down", roots: [] }] }]]));
  assert.deepEqual(seen, ["id", "s", "data"]);
});

test("a kind with no producer whose data names a node is reported, with the field and the node", () => {
  const plain = { ...payment, id: "note" as KindId };
  const N1 = id("note", "1"), data = { about: { order: O1 }, seen: ["a/b", P1], self: N1, text: "order/ 1 and more" };
  assert.deepEqual(unproduced(kindsOf(order, payment, plain))(new Map([[N1, state("waiting", data)], [O1, state("open", { payment: P1 })]])),
    [{ node: N1, at: "about.order", names: O1 }, { node: N1, at: "seen.1", names: P1 }]);
});

/** Orders that each wait on others, some with harm of their own, in graphs with cycles. */
const random = (seed: number) => { let n = seed; return (below: number): number => { n = (Math.imul(n, 1103515245) + 12345) & 0x7fffffff; return (n >> 8) % below; }; };

/** Every harm travels and nothing starts one, so the roots are the nodes harmed in themselves. */
const travels: EdgeRules = { ...(rules as EdgeRules), requires: { ...rules.requires, raises: [{ when: { standing: "impaired" as const }, cause: "upstream" as const, weight: "impaired" as const }] } };

test("in any graph, cycles too, a node carries the root of every harm it can reach and of no other", () => {
  const next = random(11);
  let reached = 0;
  for (let g = 0; g < 300; g++) {
    const ids = Array.from({ length: 2 + next(9) }, (_, i) => id("order", String(i)));
    const states: Record<string, NodeState<string, unknown>> = {};
    for (const o of ids) states[o] = { ...state("open", { payment: null }), causes: next(4) ? [] : [{ key: "anomaly:x" as never, kind: "anomaly", about: "x", weight: "impaired", roots: [] }] };
    for (let e = next(18); e > 0; e--) states[id("relation", `${g}-${e}`)] = state("active", { related: rel({ dependent: ids[next(ids.length)]!, on: ids[next(ids.length)]! }), observed: false });
    const { graph, states: out } = effective({ own: own(states), kinds, rules: travels, on: T(9) });
    for (const o of ids) {
      const expected = [...new Set([...(states[o]!.causes.length ? [o] : []), ...upstream(graph, o).filter((u) => states[u]?.causes.length)])].sort();
      const roots = [...new Set(out.get(o)!.causes.flatMap((c) => c.roots))].sort();
      assert.deepEqual(roots, expected, `graph ${g}, ${o}`);
      if (expected.some((r) => r !== o)) reached++;
    }
  }
  assert.ok(reached > 100, "harm travelled in many of them");
});

test("ten thousand nodes are read within five seconds, even in one chain that harm travels from end to end", () => {
  const n = 10_000, last = id("order", String(n - 1)), states: Record<string, NodeState<string, unknown>> = {};
  for (let i = 0; i < n; i++) states[id("order", String(i))] = state("open", { payment: i + 1 < n ? id("order", String(i + 1)) : null });
  states[last] = { ...state("open", { payment: null }), causes: [{ key: "anomaly:x" as never, kind: "anomaly", about: "x", weight: "impaired", roots: [] }] };
  const started = performance.now(), out = effective({ own: own(states), kinds, rules: travels, on: T(9) }).states;
  assert.ok(performance.now() - started < 5_000);
  assert.deepEqual(out.get(id("order", "0"))!.causes.flatMap((c) => c.roots), [last]);
});
