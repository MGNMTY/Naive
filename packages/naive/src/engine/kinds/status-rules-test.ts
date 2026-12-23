/** The records whose status any write could set to anything, held to their own rules (EE-300, EE-501, EE-525). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { edgesOf, effective } from "../../../../kernel/src/graph/model-graph.ts";
import { edgeRules, type OwnView } from "../../../../kernel/src/machine/propagate.ts";
import { parseNodeId, type Actor, type Instant, type NodeId, type NodeState, type Occurrence } from "../../../../kernel/src/machine/machine.ts";
import { BLOCKS } from "./blocks.ts";
import { REGISTERED, WORDS } from "./index.ts";
import { recordAdmission } from "./record-kind.ts";

const ADA: Actor = { kind: "person", id: "ada", verified: true };
const AGENT: Actor = { kind: "agent", id: "finance", session: null };
const T = "2026-12-23T12:00:00.000Z" as Instant;

/** What the door says when `who` moves one record, or one item of its list, from one status to another. */
const moves = (kind: string, who: Actor, from: string | null, to: string): string => {
  const b = BLOCKS.find((x) => x.kind === kind);
  assert.ok(b, `${kind} has no rules`);
  const item = (s: string) => ({ [b.part_id ?? "id"]: "x", [b.at]: s });
  const body = (s: string) => (b.list === null ? item(s) : { id: "r", [b.list]: [item(s)] });
  return recordAdmission(b, REGISTERED.get(b.kind as never)!, from === null ? null : body(from), body(to), who).then;
};

/** Each kind's commitment: the move only a person makes, which an agent's write waits for. */
const COMMITS: readonly (readonly [kind: string, from: string, to: string])[] = [
  ["account", "active", "closed"], ["deal", "term-sheet", "invested"], ["fixed-asset", "in-use", "disposed"], ["founder-idea", "open", "dropped"],
  ["lead-plan-bet", "proposed", "active"], ["lease", "proposed", "active"], ["obligation", "upcoming", "not-applicable"], ["opportunity", "negotiation", "won"],
  ["postmortem", "draft", "reviewed"], ["postmortem-action", "open", "dropped"], ["process", "draft", "active"], ["product", "building", "live"],
  ["product-capability", "building", "live"], ["purchase-order", "draft", "approved"], ["raise", "planned", "open"], ["raise-material", "draft", "approved"],
  ["raise-target", "term-sheet", "committed"], ["requirement", "active", "deleted"], ["service-engagement", "proposed", "active"],
  ["service-engagement-change", "requested", "approved"], ["service-engagement-deliverable", "delivered", "accepted"], ["service-offer", "draft", "offered"],
  ["spend-register", "cancel-requested", "cancelled"], ["stakeholder-update", "approved", "sent"], ["strategic-initiative", "proposed", "active"],
  ["strategic-initiative-milestone", "planned", "reached"], ["supplier", "candidate", "approved"], ["team-plan-role", "open", "filled"],
  ["validation-plan-assumption", "open", "passed"], ["validation-problem-form", "open", "dropped"],
];

test("an agent's write that commits the business waits for a person, and a person's passes", () => {
  for (const [kind, from, to] of COMMITS) assert.deepEqual([kind, moves(kind, AGENT, from, to), moves(kind, ADA, from, to)], [kind, "hold", "pass"]);
});

test("a record cannot skip the step where a person decides", () => {
  assert.equal(moves("purchase-order", ADA, "draft", "sent"), "refuse");
  assert.equal(moves("stakeholder-update", ADA, "draft", "sent"), "refuse");
  assert.equal(moves("deal", ADA, "sourced", "invested"), "refuse");
  assert.equal(moves("purchase-order", AGENT, null, "approved"), "hold");
});

test("what cannot be undone stays: a sent update, a disposed asset and a cancelled order move no further", () => {
  for (const [kind, end, back] of [["stakeholder-update", "sent", "draft"], ["fixed-asset", "disposed", "in-use"], ["purchase-order", "cancelled", "approved"]] as const) {
    assert.equal(moves(kind, ADA, end, back), "refuse", kind);
  }
});

test("the work between the decisions is written the same way: an agent's waits as a draft, and a person's lands", () => {
  for (const [kind, from, to] of [["purchase-order", "approved", "sent"], ["opportunity", "lead", "qualified"], ["obligation", "upcoming", "met"], ["supplier", "approved", "suspended"], ["supplier", null, "candidate"]] as const) {
    assert.deepEqual([moves(kind, AGENT, from, to), moves(kind, ADA, from, to)], ["hold", "pass"], kind);
  }
});

test("every status a business writes in a record has rules or a reason, and what is left is what Naive ships or a hand-written rule", () => {
  const coverage = JSON.parse(readFileSync(new URL("../../checks/graph-coverage.json", import.meta.url), "utf8")) as { readonly exceptions: Readonly<Record<string, string>> };
  const left = Object.entries(coverage.exceptions).filter(([, why]) => why.includes("a record status any write may set to any value")).map(([k]) => k.replace(/^schema:|\.schema\.json/g, ""));
  assert.deepEqual(left, [
    "decision#decisions[].status", "framework#status", "integration#status", "kit#status", "marketing-sitemap#pages[].sections[].draft_copy.status",
    "ontology-catalog##scope.status", "ontology-metamodel##noun.status", "standard#status",
  ]);
});

type Line = readonly [node: string, event: string, set?: Readonly<Record<string, unknown>>];
/** The edges the lines imply, and what then reaches each node along them. */
const world = (lines: readonly Line[]) => {
  const by = new Map<NodeId, Occurrence[]>(), kindOf = (n: string) => REGISTERED.get(parseNodeId(n)!.kind)!;
  for (const [node, kind, payload] of lines) by.set(node as NodeId, [...by.get(node as NodeId) ?? [], { node: node as NodeId, kind, payload: payload ?? {}, actor: ADA, at: T, override: null }]);
  const own = new Map<NodeId, NodeState<string, unknown>>();
  for (const [node, log] of by) {
    const out = kindOf(node).replayRaw!(log, T);
    assert.deepEqual(out.anomalies, [], node);
    own.set(node, out.state);
  }
  const views = [...own].map(([id, o]): OwnView => ({ id, own: o, stage: kindOf(id).stageOf(o.s), level: null, version: null }));
  const { states } = effective({ own: views, kinds: REGISTERED, rules: edgeRules(WORDS), on: T });
  return {
    edges: edgesOf(REGISTERED)(own).map((e) => `${e.dependent} ${e.kind} ${e.on}`),
    harm: Object.fromEntries([...states].filter(([, e]) => e.causes.length).map(([n, e]) => [n, e.causes.map((c) => `${c.kind} from ${c.roots.join(", ")}`)])),
  };
};

/** One supplier hosts the service the business sells. */
const HOSTED: readonly Line[] = [
  ["supplier/hetzner", "add", { id: "hetzner" }], ["supplier/hetzner", "approve"],
  ["service/api", "create", { supplier: "hetzner" }], ["service/api", "activate"],
];

test("a retired supplier harms the service it runs", () => {
  assert.deepEqual(world(HOSTED), { edges: ["service/api naive:feeds supplier/hetzner"], harm: {} });
  assert.deepEqual(world([...HOSTED, ["supplier/hetzner", "retire"]]).harm, { "service/api": ["upstream from supplier/hetzner"] });
});

test("a cancelled order leaves the bill for it with nothing behind it, and a disposed asset marks what is still paid for it", () => {
  const ordered: readonly Line[] = [["purchase-order/po-1", "draft", { id: "po-1" }], ["purchase-order/po-1", "approve"], ["invoice/b-1", "create", { order: "po-1" }]];
  assert.deepEqual(world([...ordered, ["purchase-order/po-1", "cancel"]]).harm, { "invoice/b-1": ["orphaned from purchase-order/po-1"] });
  const van: readonly Line[] = [["spend-register/van-insurance", "add", { id: "van-insurance" }], ["fixed-asset/van", "acquire", { spend: "van-insurance" }]];
  assert.deepEqual(world([...van, ["fixed-asset/van", "dispose"]]).harm, { "spend-register/van-insurance": ["deprecated from fixed-asset/van"] });
});

test("every status word can be reached from nothing", () => {
  for (const b of BLOCKS) {
    const seen = new Set<string>(["absent"]);
    for (let grew = true; grew;) {
      grew = false;
      for (const m of b.moves) if ([m.from].flat().some((f) => seen.has(f)) && m.to !== "same" && !seen.has(m.to)) { seen.add(m.to); grew = true; }
    }
    assert.deepEqual(Object.keys(b.states).filter((s) => !seen.has(s)), [], b.kind);
  }
});
