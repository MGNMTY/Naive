/** The references between Naive's records as edges (EE-501): one small software business, moved by its own events. */
import assert from "node:assert/strict";
import test from "node:test";
import { edgesOf, effective } from "../../../../kernel/src/graph/model-graph.ts";
import { edgeRules, type OwnView } from "../../../../kernel/src/machine/propagate.ts";
import { nodeId, parseNodeId, type Actor, type Instant, type KindId, type NodeId, type NodeState, type Occurrence } from "../../../../kernel/src/machine/machine.ts";
import { BLOCKS, KEPT_RECORDS } from "./blocks.ts";
import { BLOCK_KINDS, KEPT_KINDS, KINDS, REGISTERED, WORDS } from "./index.ts";
import { BY_HAND, kindOfRecord, NOT_ONE_NODE, PARTS_BY_HAND, withRefs } from "./record-edges.ts";

const ADA: Actor = { kind: "person", id: "ada", verified: true };
const SEEN: Actor = { kind: "system", id: "naive:evidence" as never };
const T = "2026-12-23T12:00:00.000Z" as Instant;
type Fields = Readonly<Record<string, unknown>>;
type Line = readonly [node: string, event: string, set?: Fields];
const kindOf = (node: string) => REGISTERED.get(parseNodeId(node)!.kind)!;

/** Every node's own state, replayed from its lines, and what then reaches it along the edges those states imply. */
const world = (lines: readonly Line[]) => {
  const by = new Map<NodeId, Occurrence[]>();
  for (const [node, kind, payload] of lines) {
    const spec = kindOf(node).table.events.find((e) => e.kind === kind);
    const actor = spec?.by.who === "system" ? SEEN : ADA;
    by.set(node as NodeId, [...by.get(node as NodeId) ?? [], { node: node as NodeId, kind, payload: payload ?? {}, actor, at: T, override: null }]);
  }
  const own = new Map<NodeId, NodeState<string, unknown>>();
  for (const [node, log] of by) {
    const out = kindOf(node).replayRaw!(log, T);
    assert.deepEqual(out.anomalies, [], node);
    own.set(node, out.state);
  }
  const views = [...own].map(([id, o]): OwnView => ({ id, own: o, stage: kindOf(id).stageOf(o.s), level: null, version: null }));
  const states = effective({ own: views, kinds: REGISTERED, rules: edgeRules(WORDS), on: T }).states;
  return { own, edges: edgesOf(REGISTERED)(own).map((e) => `${e.dependent} ${e.kind} ${e.on}`), harm: Object.fromEntries([...states].filter(([, e]) => e.causes.length).map(([n, e]) => [n, e.causes.map((c) => `${c.kind} from ${c.roots.join(", ")}`)])) };
};

/** Stripe takes the payments of one service, and one incident may be open on it. */
const BUSINESS: readonly Line[] = [
  ["connection/stripe", "declare", { id: "stripe", cluster: "payments" }], ["connection/stripe", "connect"],
  ["configuration-item/billing-api", "create", { connection: "stripe" }], ["configuration-item/billing-api", "activate"],
  ["service/subscriptions", "create", { configuration_items: ["billing-api"] }], ["service/subscriptions", "activate"],
];

test("a record's fields are its node's data, its references are edges, and nothing is harmed while everything works", () => {
  const w = world(BUSINESS);
  assert.deepEqual(w.edges, ["configuration-item/billing-api naive:feeds connection/stripe", "service/subscriptions naive:feeds configuration-item/billing-api"]);
  assert.deepEqual(w.harm, {});
  assert.deepEqual(w.own.get("configuration-item/billing-api" as NodeId)!.data, { id: "", connection: "stripe" });
});

test("a tool whose calls fail harms the service two steps away, and stops when they succeed", () => {
  const failing = [...BUSINESS, ["connection/stripe", "fail", { why: "a 503" }]] as const;
  assert.deepEqual(world(failing).harm, {
    "connection/stripe": ["anomaly from connection/stripe"],
    "configuration-item/billing-api": ["upstream from connection/stripe"],
    "service/subscriptions": ["upstream from connection/stripe"],
  });
  assert.deepEqual(world([...failing, ["connection/stripe", "recover"]]).harm, {});
  assert.deepEqual(Object.keys(world([...failing, ["connection/stripe", "revoke"]]).harm).sort(), ["configuration-item/billing-api", "service/subscriptions"]);
});

test("an open incident harms the services it names, and closing it ends that", () => {
  const open = [...BUSINESS, ["incident/outage", "create", { services: ["subscriptions"] }]] as const;
  assert.deepEqual(world(open).harm, { "service/subscriptions": ["upstream from incident/outage"] });
  const worked = [...open, ["incident/outage", "start"], ["incident/outage", "resolve"]] as const;
  assert.deepEqual([world([...open, ["incident/outage", "start"]]).harm["service/subscriptions"]?.length, world(worked).harm], [1, {}]);
  assert.deepEqual(world([...worked, ["incident/outage", "reopen"]]).harm, { "service/subscriptions": ["upstream from incident/outage"] });
});

test("a write that only changes what a record says moves its edges, and a field taken away takes its edge with it", () => {
  const over = [...BUSINESS, ["configuration-item/billing-api", "revise", { set: { connection: "adyen" }, removed: [] }]] as const;
  assert.deepEqual(world(over).edges[0], "configuration-item/billing-api naive:feeds connection/adyen");
  assert.deepEqual(world([...BUSINESS, ["configuration-item/billing-api", "revise", { set: {}, removed: ["connection"] }]]).edges, ["service/subscriptions naive:feeds configuration-item/billing-api"]);
});

test("the other record depends where the reference points at its whole", () => {
  assert.deepEqual(world([["goal/first-ten", "propose", { parent: "revenue" }]]).edges, ["goal/revenue contains goal/first-ten"]);
});

/** One budget pays for a plan, and a person's hours name them inside the one people record. */
const KEPT_BUSINESS: readonly Line[] = [
  ["budget/2027", "keep", { id: "2027" }], ["marketing-plan/2027", "create", { budget: "2027" }],
  ["people/people", "keep", { people: [{ id: "ana" }, { id: "ben" }] }], ["timesheet/w1", "create", { person: "ana", approver: "ben" }],
];

test("a record with no status is depended on like any other: a budget taken out of use harms the plan that reads it", () => {
  assert.deepEqual(world(KEPT_BUSINESS).harm, {});
  assert.deepEqual(world([...KEPT_BUSINESS, ["budget/2027", "retire"]]).harm, { "marketing-plan/2027": ["upstream from budget/2027"] });
});

test("a reference to something inside the one record of its type joins that record, once for each edge word", () => {
  assert.deepEqual(world(KEPT_BUSINESS).edges.filter((e) => e.startsWith("timesheet")), ["timesheet/w1 on people/people"]);
  assert.deepEqual(world([["timesheet/w2", "create", { person: null, approver: "" }]]).edges, []);
});

test("a reference to a goal's measure joins the goal", () => {
  assert.deepEqual(world([["exit-criteria/validation", "keep", { criteria: [{ serves: ["first-ten/paying-clients", "first-ten/refunds"] }] }]]).edges, ["exit-criteria/validation on goal/first-ten"]);
});

test("a record with no status has edges of its own, and a part of the one record is not an edge to itself", () => {
  assert.deepEqual(world([["customer/acme", "keep", { id: "acme", party: "acme-inc" }]]).edges, ["customer/acme inheres-in party/acme-inc"]);
  assert.deepEqual(world([["ownership/ownership", "keep", { grants: [{ holder: "ana", class: "common" }] }]]).edges, []);
  const own = { record: "ownership" }, kinds = kindOfRecord(BLOCKS, KEPT_RECORDS);
  assert.deepEqual(withRefs(own, [{ field: "grants[].holder", to: "ownership" }], kinds).problems, []);
  assert.match(withRefs(own, [{ field: "grants[].holder", to: "ownership", edge: "on" }], kinds).problems.join(), /names a part of its own record, so on joins it to itself/);
});

test("a reference to a node says its edge, one to no node says none, and every record type with a kind written by hand is known", () => {
  const block = BLOCKS.find((b) => b.record === "service")!, kinds = kindOfRecord(BLOCKS, KEPT_RECORDS);
  assert.match(withRefs(block, [{ field: "connections[]", to: "connection" }], kinds).problems.join(), /^service\.connections\[\]: it names a connection, which is a node, and says no edge/);
  assert.match(withRefs(block, [{ field: "x", to: "postmortem-notes", edge: "on" }], kinds).problems.join(), /has no node a reference can name, so on joins nothing/);
  assert.deepEqual(withRefs(block, [{ field: "x", to: "postmortem-notes" }], kinds).problems, []);
  const byBlock = new Set<string>([...BLOCK_KINDS, ...KEPT_KINDS].map((k) => k.id));
  const hand = KINDS.flatMap((k) => (k.source === "events" && !byBlock.has(k.id) && k.stored ? [k.stored.record] : [])).sort();
  assert.deepEqual([...Object.keys(BY_HAND), ...Object.keys(NOT_ONE_NODE), ...Object.keys(PARTS_BY_HAND)].sort(), hand);
  for (const k of Object.values(BY_HAND)) assert.ok(REGISTERED.has(k as KindId), k);
  assert.equal(nodeId("service" as KindId, "a"), "service/a");
});
