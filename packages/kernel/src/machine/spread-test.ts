// How harm and levels spread over edges (`propagate.ts`), one rule at a time, and the same answer in whatever order the nodes and edges are given.
import assert from "node:assert/strict";
import test from "node:test";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";
import { causeKey, describe, type Cause, type DerivedKind, type EdgeKind, type Effective, type Instant, type KindId, type NodeId, type RegisteredKind, type Sha, type Stage, type Weight, type Window } from "./machine.ts";
import { edgeRules, graphStates, propagate, whatIf, type Edge, type EdgeRules, type OwnView } from "./propagate.ts";

type Kind = "requires" | "feeds" | "lends" | "cites" | "uses" | "supersedes" | "twice" | "ecwit";
const NOW = "2026-01-10T00:00:00.000Z" as Instant, id = (x: string) => x as NodeId;
const rule = (raises: readonly { cause: string; weight: Weight; when: object }[], more: object = {}) => ({ raises, level_slack: null, link: "declared-only", acyclic: true, ...more });
const RULES = {
  requires: rule([{ cause: "broken", weight: "down", when: { stage: ["absent", "gone"] } }, { cause: "worry", weight: "impaired", when: { standing: "impaired" } }]),
  feeds: rule([], { level_slack: 0 }), lends: rule([], { level_slack: 0 }), cites: rule([{ cause: "stale", weight: "note", when: { moved_past_pin: true } }]),
  uses: rule([{ cause: "orphaned", weight: "down", when: { stage: ["gone"] } }], { through_successor: true }), supersedes: rule([]),
  // One cause by two lines, written both ways round.
  twice: rule([{ cause: "worry", weight: "note", when: { stage: ["gone"] } }, { cause: "worry", weight: "down", when: { standing: "note" } }]),
  ecwit: rule([{ cause: "worry", weight: "down", when: { standing: "note" } }, { cause: "worry", weight: "note", when: { stage: ["gone"] } }]),
} as unknown as EdgeRules<Kind>;
const cause = (about: string, weight: Weight, roots: readonly string[] = []): Cause => ({ kind: "own", about, weight, roots, key: causeKey("own" as never, about) }) as unknown as Cause;
const view = (name: string, { stage = "open", level = null, causes = [], version = null }: { stage?: Stage; level?: number | null; causes?: readonly Cause[]; version?: string | null } = {}): OwnView =>
  ({ id: id(name), own: { s: stage, data: null, causes }, stage, level, version: version as Sha | null });
const edge = (dependent: string, kind: Kind, on: string, more: { pin?: string; valid?: { from: string; to: string | null } } = {}): Edge<Kind> =>
  ({ kind, dependent: id(dependent), on: id(on), pin: (more.pin ?? null) as Sha | null, valid: (more.valid ?? null) as Window, source: { from: "relation", at: "relation/r" } });
const orders = <A>(xs: readonly A[]): readonly (readonly A[])[] => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest])));
/** The states, which every order of the nodes and of the edges gives alike, in id order. */
const spread = (own: readonly OwnView[], edges: readonly Edge<Kind>[]) => {
  const out = [...propagate(own, edges, RULES, NOW)];
  for (const nodes of orders(own)) assert.deepEqual([...propagate(nodes, edges, RULES, NOW)], out);
  for (const e of orders(edges)) assert.deepEqual([...propagate(own, e, RULES, NOW)], out);
  return new Map(out);
};
const brings = (n: Effective | undefined) => n?.causes.map((c) => [c.about, c.weight, c.roots]);
const sick = (name: string, weight: Weight = "down", roots: readonly string[] = []) => view(name, { causes: [cause(name, weight, roots)] });

test("only the words of edges give rules", () => {
  assert.deepEqual(Object.keys(edgeRules(KERNEL_WORDS)).sort(), KERNEL_WORDS.filter((w) => w.group === "edge").map((w) => w.word).sort());
});

test("harm passes on from where it began, at the weight of the rule, and lighter harm than the rule asks for does not", () => {
  const got = spread([view("n/a"), sick("n/b"), view("n/c"), sick("n/d", "note"), view("n/e")], [edge("n/a", "requires", "n/b"), edge("n/c", "requires", "n/a"), edge("n/e", "requires", "n/d")]);
  assert.deepEqual([brings(got.get(id("n/a"))), brings(got.get(id("n/c"))), brings(got.get(id("n/e")))], [[["requires:n/b", "impaired", ["n/b"]]], [["requires:n/a", "impaired", ["n/b"]]], []]);
  assert.deepEqual([...got.keys()], ["n/a", "n/b", "n/c", "n/d", "n/e"]);
});

test("the roots of harm are every node it began in, by id: one a kind named, the node's own, and those it was passed", () => {
  const got = spread([view("n/a"), sick("n/m", "down", ["n/z"]), sick("n/b", "down", ["n/y"])], [edge("n/a", "requires", "n/m"), edge("n/m", "requires", "n/b")]);
  assert.deepEqual(brings(got.get(id("n/a"))), [["requires:n/m", "impaired", ["n/b", "n/m", "n/y", "n/z"]]]);
});

test("a node nobody wrote is absent, and what requires it is down", () => {
  const got = spread([view("n/a")], [edge("n/a", "requires", "n/gone")]);
  assert.deepEqual([got.get(id("n/gone"))?.stage, brings(got.get(id("n/a")))], ["absent", [["requires:n/gone", "down", ["n/gone"]]]]);
});

test("one cause two lines of a rule raise is one, at the heavier weight and with the roots of both, whichever is first", () => {
  for (const kind of ["twice", "ecwit"] as const) {
    const got = spread([view("n/a"), view("n/b", { stage: "gone", causes: [cause("x", "note", ["n/r"])] })], [edge("n/a", kind, "n/b")]);
    assert.deepEqual(brings(got.get(id("n/a"))), [[`${kind}:n/b`, "down", ["n/b", "n/r"]]]);
    const passed = spread([view("n/a"), view("n/b", { stage: "gone" }), sick("n/c")], [edge("n/a", kind, "n/b"), edge("n/b", "requires", "n/c")]);
    assert.deepEqual(brings(passed.get(id("n/a"))), [[`${kind}:n/b`, "down", ["n/b", "n/c"]]]);
  }
});

test("two edges to one node, or two nodes along one kind, each bring their own", () => {
  const got = spread([view("n/a"), view("n/b", { stage: "gone" }), view("n/c", { stage: "gone" })], [edge("n/a", "uses", "n/b"), edge("n/a", "requires", "n/b"), edge("n/a", "requires", "n/c")]);
  assert.deepEqual(brings(got.get(id("n/a")))?.map(([about]) => about).sort(), ["requires:n/b", "requires:n/c", "uses:n/b"]);
});

test("a pin is moved past only once the node has another version, and a node with no version moves past none", () => {
  const stale = (version: string | null, pin?: string) => brings(spread([view("n/a"), view("n/b", { version })], [edge("n/a", "cites", "n/b", pin ? { pin } : {})]).get(id("n/a")))?.length;
  assert.deepEqual([stale("two", "one"), stale("one", "one"), stale(null, "one"), stale("two")], [1, 0, 0, 0]);
});

test("an edge holds from its start until just before its end, or for good, and a node has none on itself", () => {
  const at = (from: string, to: string | null) => brings(spread([view("n/a"), sick("n/b")], [edge("n/a", "requires", "n/b", { valid: { from, to } })]).get(id("n/a")))?.length;
  const [past, later] = ["2026-01-01T00:00:00.000Z", "2026-02-01T00:00:00.000Z"];
  assert.deepEqual([at(past, null), at(past, later), at(NOW, later), at(past, NOW), at(later, null)], [1, 1, 1, 0, 0]);
  assert.deepEqual(brings(spread([sick("n/a")], [edge("n/a", "requires", "n/a")]).get(id("n/a"))), [["n/a", "down", ["n/a"]]]);
});

test("what takes the place of a node that is gone is read for it, up the line, by the kinds of edge that say so", () => {
  const own = [view("n/a"), view("n/b", { stage: "gone" }), view("n/c", { stage: "gone" }), view("n/d")], line = [edge("n/c", "supersedes", "n/b"), edge("n/d", "supersedes", "n/c")];
  assert.deepEqual(brings(spread(own, [...line, edge("n/a", "uses", "n/b")]).get(id("n/a"))), []);
  assert.deepEqual(brings(spread(own, [...line, edge("n/a", "requires", "n/b")]).get(id("n/a")))?.[0]?.[0], "requires:n/b");
  // While it stands it is itself, though a newer one is there: the harm shown is its own.
  const lives = spread([view("n/a"), view("n/b"), view("n/c", { stage: "gone" })], [edge("n/c", "supersedes", "n/b"), edge("n/a", "uses", "n/b")]);
  assert.deepEqual(brings(lives.get(id("n/a"))), []);
  // Two that take each other's place end somewhere, and a node is never what takes its own place.
  assert.equal(brings(spread([view("n/a"), view("n/b", { stage: "gone" }), view("n/c", { stage: "gone" })], [edge("n/c", "supersedes", "n/b"), edge("n/b", "supersedes", "n/c"), edge("n/a", "uses", "n/b")]).get(id("n/a")))?.length, 1);
  assert.deepEqual(brings(spread([view("n/a", { stage: "gone" }), view("n/b", { stage: "gone" })], [edge("n/a", "supersedes", "n/b"), edge("n/a", "uses", "n/b")]).get(id("n/a"))), []);
  // Of two that take one place, the first by id does.
  assert.deepEqual(brings(spread([view("n/a"), view("n/b", { stage: "gone" }), view("n/c", { stage: "gone" }), view("n/d")], [edge("n/c", "supersedes", "n/b"), edge("n/d", "supersedes", "n/b"), edge("n/a", "uses", "n/b")]).get(id("n/a")))?.[0]?.[0], "uses:n/c");
});

test("a node is no higher than what feeds it, and says which held it down", () => {
  const level = (own: number | null, feeds: readonly (number | null)[], more: readonly Edge<Kind>[] = []) => {
    const got = spread([view("n/a", { level: own }), ...feeds.map((l, i) => view(`n/f${i}`, { level: l }))], [...feeds.map((_, i) => edge("n/a", "feeds", `n/f${i}`)), ...more]).get(id("n/a"))!;
    return [got.level, got.capped_by];
  };
  assert.deepEqual(level(5, []), [5, []]);
  assert.deepEqual(level(5, [3, 1]), [1, ["n/f1"]]);
  assert.deepEqual(level(5, [1, 3, 1]), [1, ["n/f0", "n/f2"]]);
  assert.deepEqual(level(2, [2]), [2, []]);
  assert.deepEqual(level(2, [2, 5]), [2, []]);
  assert.deepEqual(level(2, [null]), [2, []]);
  assert.deepEqual(level(null, [3, 3]), [3, ["n/f0"]]);
  assert.deepEqual(level(5, [1], [edge("n/a", "lends", "n/f0")]), [1, ["n/f0"]]);
  assert.deepEqual(level(5, [5], [edge("n/a", "requires", "n/low")]), [5, []]);
  assert.equal(spread([view("n/a", { level: 5 }), view("n/b", { level: 1 })], [edge("n/a", "requires", "n/b")]).get(id("n/a"))?.level, 5, "only what feeds it holds it down");
  assert.deepEqual(level(5, [4], [edge("n/f0", "feeds", "n/low"), edge("n/low", "requires", "n/f0")]), [4, ["n/f0"]]);
});

test("what would change names every node whose stage, level, harm, its weight, its roots or what holds it down is another", () => {
  const moved = (own: readonly OwnView[], edges: readonly Edge<Kind>[], change: OwnView) => whatIf(own, edges, RULES, NOW, change).map((x) => x.id);
  const a = view("n/a", { level: 5 });
  assert.deepEqual(moved([a, sick("n/b")], [edge("n/a", "requires", "n/b")], sick("n/b")), []);
  assert.deepEqual(moved([a, view("n/b")], [edge("n/a", "requires", "n/b")], sick("n/b")), ["n/a", "n/b"]);
  assert.deepEqual(moved([view("n/b")], [], view("n/b", { stage: "done" })), ["n/b"]);
  assert.deepEqual(moved([view("n/b", { level: 1 })], [], view("n/b", { level: 2 })), ["n/b"]);
  assert.deepEqual(moved([a], [], view("n/z")), ["n/z"], "nobody wrote it before");
  assert.deepEqual(moved([a], [], sick("n/z")), ["n/z"]);
  // The same harm at another weight or from elsewhere, and another cause of the same weight.
  const at = (weight: Weight, ...roots: string[]) => view("n/b", { causes: [cause("x", "down", ["n/b"]), cause("y", weight, roots)] });
  for (const [then, other] of [[at("note", "n/r"), true], [at("impaired", "n/q"), true], [at("impaired", "n/r", "n/q"), true], [at("impaired", "n/p"), true], [at("impaired", "n/r"), false], [view("n/b", { causes: [cause("x", "down", ["n/b"]), cause("z", "impaired", ["n/r"])] }), true]] as const) assert.deepEqual(moved([at("impaired", "n/r")], [], then), other ? ["n/b"] : []);
  assert.deepEqual(moved([at("impaired", "n/p", "n/r")], [], at("impaired", "n/p", "n/q")), ["n/b"]);
  // The same level, held there by another: by one more, and by one in another's place.
  const fed = (x: number, y: number) => [a, view("n/x", { level: x }), view("n/y", { level: y })], edges = [edge("n/a", "feeds", "n/x"), edge("n/a", "feeds", "n/y")];
  assert.deepEqual(moved(fed(1, 2), edges, view("n/y", { level: 1 })), ["n/a", "n/y"]);
  assert.deepEqual(whatIf([a, view("n/x", { level: 1 })], edges, RULES, NOW, view("n/y", { level: 1 })).find((x) => x.id === "n/a")?.then.capped_by, ["n/x", "n/y"]);
});

test("a kind worked out from its edges reads the ones before it, over the edges that hold now, each kind of edge apart", () => {
  const read: string[] = [];
  const derived = (name: string, after: readonly string[]) => describe({
    id: name as KindId, source: "edges", states: { low: { stage: "open" }, high: { stage: "done" } }, reads: ["requires"], after: after as KindId[],
    derive: (depends: (e: EdgeKind) => readonly Effective[]) => { const on = depends("requires" as EdgeKind); read.push(`${name}(${on.map((n) => `${n.id} ${n.stage}`).join(", ")})`); return { s: on.length && on.every((n) => n.stage === "done") ? "high" : "low", data: null, causes: [] }; },
  } as unknown as DerivedKind<"low" | "high", unknown>) as unknown as RegisteredKind;
  const kinds = new Map(([["a", ["b", "nobody"]], ["b", ["c"]], ["c", []], ["d", ["b"]]] as const).map(([k, after]) => [k as KindId, derived(k, after)]));
  const gone = { valid: { from: "2026-01-01T00:00:00.000Z", to: "2026-01-02T00:00:00.000Z" } };
  const got = graphStates({
    kinds, on: NOW, rules: RULES as never, own: [view("n/1", { stage: "done" }), view("n/2"), view("d/own", { stage: "gone" })],
    edges: [edge("a/1", "requires", "b/1"), edge("b/1", "requires", "c/1"), edge("c/1", "requires", "n/1"), edge("c/1", "feeds", "n/2"), edge("c/1", "requires", "n/2", gone), edge("c/1", "requires", "c/1"), edge("n/2", "requires", "d/own"), edge("c/2", "requires", "n/2")] as unknown as readonly Edge[],
  });
  assert.deepEqual(read, ["c(n/1 done)", "c(n/2 open)", "b(c/1 done)", "a(b/1 done)"]);
  assert.deepEqual(["a/1", "b/1", "c/1", "c/2", "d/own"].map((n) => got.get(id(n))?.stage), ["done", "done", "done", "open", "gone"]);
});
