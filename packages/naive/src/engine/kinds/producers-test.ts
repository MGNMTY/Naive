/** What each of Naive's hand-written kinds depends on, read off its own nodes' state (EE-501, the Edges and propagation view). */
import assert from "node:assert/strict";
import test from "node:test";
import { edgesOf, effective } from "../../../../kernel/src/graph/model-graph.ts";
import { edgeRules, type OwnView } from "../../../../kernel/src/machine/propagate.ts";
import { nodeId, type Instant, type KindId, type NodeId, type NodeState, type Sha } from "../../../../kernel/src/machine/machine.ts";
import { rungNode } from "./document.ts";
import { BLOCK_KINDS, KINDS, REGISTERED, WORDS } from "./index.ts";

const id = (kind: string, key: string): NodeId => nodeId(kind as KindId, key);
const state = (s: string, data: unknown): NodeState<string, unknown> => ({ s, data, causes: [] });
const edges = (own: Readonly<Record<string, NodeState<string, unknown>>>): readonly string[] =>
  edgesOf(REGISTERED)(new Map(Object.entries(own) as [NodeId, NodeState<string, unknown>][])).map((e) => `${e.dependent} ${e.kind} ${e.on}${e.pin ? ` @${e.pin}` : ""}`);
const read = (own: Readonly<Record<string, NodeState<string, unknown>>>, versions: Readonly<Record<string, string>> = {}) => {
  const views: readonly OwnView[] = Object.entries(own).map(([n, o]) => ({ id: n as NodeId, own: o, stage: REGISTERED.get(n.split("/")[0] as KindId)!.stageOf(o.s), level: null, version: (versions[n] ?? null) as Sha | null }));
  return effective({ own: views, kinds: REGISTERED, rules: edgeRules(WORDS), on: "2026-12-23T00:00:00.000Z" as Instant }).states;
};
const noun = (more: object): unknown => ({ text: null, text_hash: null, verdict: null, admitted_by: null, rejected_by: null, retired_by: null, replaced_by: [], ...more });

/**
 * The hand-written kinds with no producer, each with why. A kind leaves this list when it gains one, and a new kind
 * that depends on nothing says so here.
 */
const NONE: Readonly<Record<string, string>> = {
  box: "it is the whole model and depends on no node in it",
  connection: "its state holds the vendor's cluster and why it failed, and no node",
  "copy-element": "its state holds no data yet, so what it copies is not in it",
  decision: "its state holds no data yet, so the records it read are not in it",
  "extension-install": "its state holds the version it runs, and no node",
  "idea-slot": "the idea its id names is a record with no kind of its own",
  "loop-occurrence": "its state holds no data yet, so its loop is not in it",
  phase: "it is the business's own phase and depends on no node",
  publication: "its state holds the hash asked for and the hash served, and no node",
  "reasoning-loop": "its state holds counts and the pending call, and no node",
  role: "its state holds its id alone, so what it answers for is not in it",
  "signing-key": "its state holds no data yet, so whose key it is is not in it",
  start: "it holds who claimed the folder, a person outside the model",
  "target-part": "its state holds its id alone, so its target is not in it",
};

test("every hand-written kind says what its nodes depend on, or why they depend on nothing", () => {
  const generated = new Set<string>(BLOCK_KINDS.map((k) => k.id));
  const silent = KINDS.filter((k) => k.source === "events" && !generated.has(k.id) && !REGISTERED.get(k.id)?.produces).map((k) => k.id as string);
  assert.deepEqual(silent, Object.keys(NONE).sort());
});

test("an element is as far along as the weakest of its slots, with no edge handed in", () => {
  const slot = (name: string, s: string) => [id("element-slot", `1.1.1/${name}`), state(s, { source: null, method: null })] as const;
  const E = id("element", "1.1.1"), at = (s: string) => read(Object.fromEntries([slot("inputs", "verified"), slot("outputs", s)])).get(E)?.own.s;
  assert.deepEqual([at("absent"), at("proposed"), at("declared"), at("verified")], ["hole", "proposed", "declared", "verified"]);
});

test("a document goes stale when a record it was built from moves past the hash it was built at", () => {
  const D = rungNode("pitch-deck", "copy"), R = "record/a.json";
  const own = { [D]: state("approved", { approved_by: "ana", built_from: [{ record: "a.json", sha256: "aa" }, { record: "b.json" }], changed: [] }) };
  assert.deepEqual(edges(own), [`${D} naive:binds ${R} @aa`]);
});

test("a permission is about its role, waits on a decision while it widens and rests on it after", () => {
  const P = id("permission", "sales-lead"), data = { role: "sales-lead", decision: "widen-1" };
  assert.deepEqual(edges({ [P]: state("widening", data) }), [`${P} naive:decides decision/widen-1`, `${P} on role/sales-lead`]);
  assert.deepEqual(edges({ [P]: state("active", data) }), [`${P} naive:cites decision/widen-1`, `${P} on role/sales-lead`]);
  assert.deepEqual(edges({ [P]: state("absent", { role: "", decision: null }) }), []);
  assert.deepEqual(read({ [P]: state("widening", data), "decision/widen-1": state("open", {}) }).get(P)?.causes.map((c) => c.kind), ["naive:undecided"]);
});

test("a noun rests on the decisions about it, and the noun that replaced it takes its place", () => {
  const own = { "noun/client": state("retired", noun({ admitted_by: "EE-1", retired_by: "EE-2", replaced_by: ["customer"] })) };
  assert.deepEqual(edges(own), ["noun/client naive:cites decision/EE-1", "noun/client naive:cites decision/EE-2", "noun/customer supersedes noun/client"]);
});

test("a worker is an instance of its role, and is orphaned when a role is retired", () => {
  const W = id("worker", "w1"), own = { [W]: state("active", { role: "sales-rep", sponsor: "ana", writes: [], expires: null, deployed_by: "ana" }) };
  assert.deepEqual(edges(own), [`${W} instance-of role/sales-rep`]);
  assert.deepEqual(read({ ...own, "role/sales-rep": state("retired", { id: "sales-rep" }) }).get(W)?.causes.map((c) => c.kind), ["orphaned"]);
});

test("a gap rests on the decision that answered it, a recipe waits on its open rollback question, and a run has its child runs", () => {
  const run = { settled: [], waiting: [], failed: null, reason: null, version: null, children: [{ step: "s", child: "r1.s", end: "running" }] };
  assert.deepEqual(edges({ "gap/g": state("changing_thing", { decision: "d1", reason: null, differed: 1 }) }), ["gap/g naive:cites decision/d1"]);
  assert.deepEqual(edges({ "recipe/r": state("rollback-proposed", { live: "a", held: null, previous: null, rollback: "d2" }) }), ["recipe/r naive:decides decision/d2"]);
  assert.deepEqual(edges({ "workflow-run/r1": state("running", run) }), ["workflow-run/r1 contains workflow-run/r1.s"]);
});
