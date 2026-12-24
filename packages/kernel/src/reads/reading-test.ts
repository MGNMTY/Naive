// What one reader is shown, and what two nodes joined read as. Pure: the nodes are given, and each case is a rule that could be left out with every other test passing.
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { brings, compare, erasedWith, joinedEdges, readAsOne, same as SameKind } from "../graph/same.ts";
import { edgesOf, modelGraph, unproduced } from "../graph/model-graph.ts";
import { causeKey, describe, producer, type Audience, type Cause, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type NodeState, type Parsed } from "../machine/machine.ts";
import type { Edge } from "../machine/propagate.ts";
import type { Envelope } from "../ports/timeline.ts";
import { registryOf, type AnyKind } from "../registry/kind-registry.ts";
import { readWord } from "../vocabulary/word.ts";
import { openParts, partDigest, payloadDigest, type Part } from "./payload-parts.ts";
import { sightOf, wouldSay, type Reader } from "./visible.ts";
import { payloadOf, unreadable, versionOf, worldFrom } from "./world.ts";

type Data = Readonly<Record<string, unknown>>;
const f = (p: string) => p as FieldPath, id = (x: string) => x as NodeId, AT = "2026-01-10T00:00:00.000Z" as Instant;
const row = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "", parse: (raw: unknown): Parsed<Data> => ({ ok: true, value: raw as Data }) } as const;
const kind = (name: string, more: Partial<NodeKind<"absent" | "open" | "over", Data, { write: Data }>> = {}) => ({
  id: name as KindId, source: "events", states: { absent: { stage: "absent" }, open: { stage: "open" }, over: { stage: "gone", absorbing: true } }, initial: { s: "absent", data: {} },
  events: { write: row }, moves: [{ from: "absent", on: "write", to: "open" }], reduce: (d, e) => ({ ...d, ...e.payload }), ...more,
}) satisfies NodeKind<"absent" | "open" | "over", Data, { write: Data }>;
const seen = (node: Audience, fields?: Record<string, Audience>) => ({ visibility: { node, history: node, ...(fields ? { fields } : {}) } });
const needs = { produces: producer(["requires"], ({ data }: { readonly data: Data }) => (typeof data["needs"] === "string" ? [{ kind: "requires", on: data["needs"] as NodeId, at: f("needs") }] : [])) };
const ANYONE: Audience = { who: "anyone" };
const model = await Effect.runPromise(registryOf([{ product: "desk", words: [], kinds: [
  kind("note"), kind("task", needs), kind("diary", seen({ who: "party", field: f("owner") })), kind("payslip", seen({ who: "role", role: "books" })),
  kind("grant", { states: { absent: { stage: "absent" }, open: { stage: "open" }, over: { stage: "gone", absorbing: true }, kept: { stage: "done" } } as never }), kind("room", seen({ who: "granted", by: "grant" as KindId, over: f("over[]"), to: f("to") })), kind("duty", seen({ who: "readers", of: [f("of[]")] })),
  kind("deal", seen(ANYONE, { price: { who: "party", field: f("owner") } })),
] as unknown as AnyKind[] }]));
const node = (s: string, data: Data, more: Partial<NodeState<string, unknown>> = {}): NodeState<string, unknown> => ({ s, data, causes: [], ...more });
const own = (nodes: Record<string, NodeState<string, unknown>>) => new Map(Object.entries(nodes)) as unknown as ReadonlyMap<NodeId, NodeState<string, unknown>>;
const ann: Reader = { actor: "ann", as: "act" } as Reader;
const cause = (about: string, weight: Cause["weight"] = "impaired", roots: readonly string[] = [], word = "stale"): Cause => ({ kind: word, about, weight, roots: roots as NodeId[], key: causeKey(word as never, about) }) as Cause;

test("a role is held only by a reader the host says holds it", () => {
  const nodes = own({ "payslip/1": node("open", {}) });
  assert.deepEqual([null, ann, { ...ann, roles: ["books"] } as Reader].map((r) => sightOf(model, nodes, r).node("payslip/1")), [false, false, true]);
});

test("a grant lets in whom it names, while it is live, to what it names", () => {
  const sees = (s: string, to: string, by = "grant/1") => sightOf(model, own({ [by]: node(s, { to, over: ["room/1"] }), "room/1": node("open", {}), "room/2": node("open", {}) }), ann);
  assert.deepEqual([sees("open", "ann"), sees("kept", "ann"), sees("over", "ann"), sees("open", "ben"), sees("open", "ann", "note/1")].map((x) => x.node("room/1")), [true, true, false, false, false]);
  assert.equal(sees("open", "ann").node("room/2"), false);
  assert.equal(sightOf(model, own({ "grant/1": node("open", { to: "ann", over: ["room/1"] }), "room/1": node("open", {}) }), null).node("room/1"), false);
});

test("what is read by the readers of others needs every one of them, each a node, and at least one", () => {
  const nodes = (of: unknown) => own({ "duty/1": node("open", { of }), "note/1": node("open", {}), "diary/1": node("open", { owner: "ben" }) });
  for (const [of, may] of [[["note/1"], true], [["note/1", "diary/1"], false], [[], false], [[5], false], [["note/1", 5], false]] as const) assert.equal(sightOf(model, nodes(of), ann).node("duty/1"), may, JSON.stringify(of));
});

test("a hidden node says nothing, and a hidden field is left out of one that is read", () => {
  const sight = sightOf(model, own({ "diary/1": node("open", { owner: "ben", text: "x" }), "deal/1": node("open", { owner: "ben", price: 5 }), "note/1": node("open", null as never) }), ann);
  assert.deepEqual([sight.data("diary/1", { text: "x" }), sight.data("deal/1", { owner: "ben", price: 5 }), sight.data("note/1", null)], [{}, { owner: "ben" }, {}]);
  assert.deepEqual([sight.whole("deal/1"), sight.node("deal/1"), sight.whole("deal/new", { owner: "ann" }), sight.whole("deal/new", { owner: "ben" })], [false, true, true, false]);
});

test("harm from a hidden node is shown without its name, and two such read as one, at the heavier weight", () => {
  const sight = sightOf(model, own({ "diary/1": node("open", { owner: "ben" }), "diary/2": node("open", { owner: "ben" }), "note/1": node("open", {}), "note/2": node("open", {}) }), ann);
  const [one, ...more] = sight.causes([cause("requires:diary/1", "down", ["note/1", "diary/1"]), cause("requires:diary/2", "impaired", ["note/2"])]);
  assert.deepEqual([one?.weight, one?.roots, more], ["down", ["note/1", "note/2"], []]);
  assert.ok(!JSON.stringify(one).includes("diary"));
  // A name nobody wrote anything of hides nothing.
  assert.equal(sight.causes([cause("requires:diary/none")])[0]?.about, "requires:diary/none");
});

test("what a draft would say is worked out for a node nobody wrote yet, and for no other", () => {
  const e = { entryclass: "draft", actor: "bot", events: ["note/old", "ghost/1", "note/erased", "note/new"].map((x) => ({ node: x, event: "write" })) } as unknown as Envelope;
  const set = (n: number) => ({ set: { n }, removed: [] });
  assert.deepEqual([...wouldSay(model, { own: own({ "note/old": node("open", { n: 0 }) }), at: AT }, e, [set(1), set(2), null, set(4)])], [["note/new", { n: 4 }]]);
});

// ---------------------------------------------------------------- the world

const world = (nodes: Record<string, NodeState<string, unknown>>) => worldFrom(own(nodes), model, AT);
const relation = (dependent: string, on: string, valid: { from: string; to: string | null } | null = null) => node("active", { related: { edge: "requires", dependent, on, valid }, observed: false });
const day = (n: number) => `2026-01-${String(n).padStart(2, "0")}T00:00:00.000Z`;

test("the next time anything changes by itself is the first deadline or end of a window after now", () => {
  const due = (...days: number[]) => node("open", {}, { waiting: days.map((d) => ({ timer: `t${d}`, due: day(d) })) as never });
  const next = (nodes: Record<string, NodeState<string, unknown>>) => world(nodes).next();
  assert.equal(next({}), null);
  assert.equal(next({ "note/1": due(20, 12), "note/2": due(15) }), day(12));
  assert.equal(next({ "note/1": due(20), "note/2": node("open", {}), "relation/r": relation("note/1", "note/2", { from: day(5), to: day(14) }) }), day(14));
  assert.equal(next({ "note/1": node("open", {}), "relation/r": relation("note/1", "note/2", { from: day(10), to: null }) }), null);
});

test("what a node depends on is by its own edges of the kind asked for", () => {
  const w = world({ "note/1": node("open", {}), "note/2": node("open", {}), "note/3": node("open", {}), "relation/a": relation("note/1", "note/2"), "relation/b": relation("note/3", "note/1"), "relation/c": relation("note/3", "note/gone") });
  assert.deepEqual([w.depends(id("note/1"), "requires").map((n) => n.id), w.depends(id("note/3"), "requires").map((n) => [n.id, n.stage]), w.depends(id("note/1"), "supersedes")], [["note/2"], [["note/1", "open"], ["note/gone", "absent"]], []]);
});

test("a line is unreadable only if it moved a node, under a table its kind here never had", () => {
  const line = (tag: string, node: string, version: string) => ({ seq: 1, outcome: { _tag: tag }, envelope: { events: [{ node, kind: node.split("/")[0] }] }, tableVersions: [version] }) as never;
  const now = model.kinds.get("note" as KindId)!.machine;
  assert.equal(unreadable([line("held", "note/1", "old"), line("moved", "ghost/1", "old"), line("moved", "note/1", now)], model.kinds), null);
  assert.deepEqual(unreadable([line("moved", "note/1", "old")], model.kinds), { seq: 1, node: "note/1", kind: "note" });
});

test("an event hands its kind the fields it set, and an amend its whole change, also when nothing is left of it", () => {
  const note = model.kinds.get("note" as KindId)!, change = { set: { a: 1 }, removed: ["b"] };
  assert.deepEqual([payloadOf(note, "write", change), payloadOf(note, "amend", change), payloadOf(note, "write", null), payloadOf(note, "amend", null), payloadOf(undefined, "amend", change)], [{ a: 1 }, change, {}, { set: {}, removed: [] }, { a: 1 }]);
});

test("a node in several states at once has another version in each", () => {
  const at = (...active: string[]) => versionOf({ says: null }, { ...node("open", {}), cfg: { active, history: {} } } as never);
  assert.notEqual(at("open", "a"), at("open", "b"));
});

// ---------------------------------------------------------------- the edges and names a node gives

test("a node that names another is found when its kind says nothing of edges, and only then", () => {
  const found = unproduced(model.kinds)(own({
    "note/1": node("open", { a: { b: ["task/1", null, 5, "see task/1 now", "https"] }, me: "note/1", x: "ghost/1" }), "task/2": node("open", { needs: "note/1" }), "relation/r": relation("note/1", "task/1"),
    "same/s": node("proposed", { same: { kept: "note/1", other: "note/2" } }), nonsense: node("open", { a: "task/1" }),
  }));
  assert.deepEqual(found, [{ node: "note/1", at: "a.b.0", names: "task/1" }]);
});

test("the same edge from two nodes is one, from the first by id, and the edges come in one order whatever order the nodes do", () => {
  const nodes = { "relation/b": relation("note/1", "note/2"), "relation/a": relation("note/1", "note/2"), "relation/c": relation("note/0", "note/2"), "relation/d": relation("note/1", "note/2", { from: day(1), to: day(2) }), "relation/e": relation("note/1", "note/2", { from: day(1), to: day(3) }) };
  const all = edgesOf(model.kinds), edges = all(own(nodes));
  assert.deepEqual(edges.map((e) => [e.dependent, e.valid?.to ?? null, e.source.at]), [["note/0", null, "relation/c"], ["note/1", day(2), "relation/d"], ["note/1", day(3), "relation/e"], ["note/1", null, "relation/a"]]);
  assert.deepEqual(all(own(Object.fromEntries(Object.entries(nodes).reverse()))), edges);
});

test("a producer is told every state its node is in", () => {
  const told: unknown[] = [], spy = describe({ ...kind("task"), produces: producer(["requires"], (n: { cfg?: { active: readonly string[] } }) => { told.push(n.cfg?.active ?? null); return []; }) } as never), kinds = new Map([["task" as KindId, spy]]) as never;
  const nodes = own({ "task/1": node("open", {}, { cfg: { active: ["open", "deep"], history: {} } } as never), "task/2": node("open", {}) });
  edgesOf(kinds)(nodes); brings(nodes, kinds, { kept: id("task/2"), other: id("task/1") }); brings(nodes, kinds, { kept: id("task/1"), other: id("task/2") });
  assert.deepEqual(told, [["open", "deep"], null, ["open", "deep"], null]);
});

// ---------------------------------------------------------------- two nodes joined

const pair = (kept: string, other: string, more: Data = {}) => node("joined", { same: { kept, other }, why: "x", joined: day(1), parted: null, settled: [], starts: [], ...more });

test("each answer about a pair is kept beside the ones before it", () => {
  const step = (data: Data, kindOf: string, payload: Data) => SameKind.reduce!(data as never, { kind: kindOf, payload } as never, "joined", { at: day(5) } as never) as unknown as Data;
  const joined = pair("note/1", "note/2").data as Data;
  assert.deepEqual(step(step(joined, "settle", { settled: ["a"] }), "settle", { settled: ["b", "a"] })["settled"], ["a", "b"]);
  assert.deepEqual(step(joined, "reject", { why: "two people" }), { ...joined, why: "two people" });
});

test("a node is erased with every node it is one thing with, and with no other", () => {
  const nodes = own({ "same/a": pair("note/1", "note/2"), "same/b": pair("note/1", "note/3"), "same/c": pair("note/7", "note/8"), "same/d": node("proposed", { same: { kept: "note/1", other: "note/9" }, joined: null, parted: null }) });
  assert.deepEqual([erasedWith(nodes, id("note/2")), erasedWith(nodes, id("note/8")), erasedWith(nodes, id("note/9"))], [["note/1", "note/2", "note/3"], ["note/7", "note/8"], ["note/9"]]);
});

test("the kept node carries its own harm and the other's, and a pair of which one is gone reads as what is left", () => {
  const nodes = { "note/1": node("open", {}, { causes: [cause("mine")] }), "note/2": node("open", {}, { causes: [cause("its"), cause("settled")] }) };
  const settled = [causeKey("stale" as never, "settled:note/2")];
  assert.deepEqual(readAsOne(own({ ...nodes, "same/s": pair("note/1", "note/2", { settled }) })).get(id("note/1"))?.causes.map((c) => c.about), ["mine", "its:note/2"]);
  for (const gone of ["note/1", "note/2"]) {
    const left = Object.fromEntries(Object.entries(nodes).filter(([x]) => x !== gone)), read = readAsOne(own({ ...left, "same/s": pair("note/1", "note/2") }));
    assert.deepEqual([read.has(id("note/2")), read.get(id("note/1"))?.causes.length ?? null], [false, gone === "note/1" ? null : 1]);
  }
});

test("an edge between two that are one is dropped, and one a node has on itself is left to be refused", () => {
  const edge = (dependent: string, on: string) => ({ kind: "requires", dependent, on, pin: null, valid: null, source: { from: "relation", at: "relation/r" } }) as unknown as Edge;
  const read = joinedEdges([edge("note/1", "note/2"), edge("note/3", "note/3"), edge("note/2", "note/3")], own({ "same/s": pair("note/1", "note/2") }));
  assert.deepEqual(read.map((e) => [e.dependent, e.on]), [["note/3", "note/3"], ["note/1", "note/3"]]);
});

test("what differs of two nodes is named from both sides, with the states, harm and deadlines each has", () => {
  const nodes = own({ "note/1": node("open", { a: 1, only: true, none: undefined }), "note/2": node("open", { a: 2, more: null }, { cfg: { active: ["open", "deep"], history: {} }, causes: [cause("x")], waiting: [{ timer: "day", due: day(12) }] } as never), "note/3": node("open", null as never) });
  const read = (kept: string, other: string) => compare(nodes, { kept: id(kept), other: id(other) });
  assert.deepEqual(read("note/1", "note/2")?.differs, ["a", `cause ${causeKey("stale" as never, "x")}`, "deadline day", "more", "none", "only", "state"]);
  assert.deepEqual(read("note/3", "note/1")?.differs, ["a", "none", "only"]);
  assert.equal(read("note/1", "note/9"), null);
  assert.equal(read("note/9", "note/1"), null);
});

test("what the other brings is its harm and each node it names, and nothing for a node nobody wrote", () => {
  const nodes = own({ "task/1": node("open", { needs: "note/1" }, { causes: [cause("x")] }), "note/1": node("open", {}, { causes: [cause("y")] }) });
  const from = (other: string) => brings(nodes, model.kinds, { kept: id("task/0"), other: id(other) });
  assert.deepEqual([from("task/1"), from("note/1"), from("task/9")], [[causeKey("stale" as never, "x:task/1"), "note/1"], [causeKey("stale" as never, "y:note/1")], []]);
});

test("a node with no edge is in the graph too, and one only an edge names", () => {
  const edge = { kind: "requires", dependent: id("task/1"), on: id("note/9") } as unknown as Edge;
  assert.deepEqual([...modelGraph([id("note/1"), id("task/1")], [edge]).at.keys()], ["note/1", "note/9", "task/1"]);
});

test("parts open only when as many are given as were signed, each the one that was", () => {
  const part = (text: string): Part => ({ salt: "s", text }), a = part('{"set":{"x":1},"removed":[]}'), b = part('{"set":{"x":2},"removed":[]}'), digests = [a, b].map(partDigest), signed = payloadDigest(digests);
  assert.deepEqual([openParts(signed, digests, [a]), openParts(signed, digests, [a, b, null]), openParts(signed, digests, [a, a]), openParts("other", digests, [a, b])], [null, null, 1, null].map((at) => ({ _tag: "NotSigned", part: at })));
  const open = openParts(signed, digests, [null, b]);
  assert.deepEqual(open._tag === "Opened" && [open.erased, open.changes[0]], [[0], null]);
});

test("a word taken back reads as the one in its place, or as itself where there is none", () => {
  const retired = { s: "retired", successor: null, since: 2 } as const;
  assert.deepEqual([readWord("old", retired), readWord("old", { ...retired, successor: "kept" })], ["old", "kept"]);
});
