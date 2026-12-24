// A node that promised a result is done only while the result is (the edge word `promises`).
import assert from "node:assert/strict";
import { test } from "node:test";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";
import type { EdgeKind, Instant, NodeId, Stage } from "./machine.ts";
import { edgeRules, propagate, type Edge, type OwnView } from "./propagate.ts";

const RULES = edgeRules(KERNEL_WORDS), ON = "2026-01-10T00:00:00.000Z" as Instant, id = (n: string | number) => `plan/${n}` as NodeId;
const view = (n: string | number, stage: Stage): OwnView => ({ id: id(n), own: { s: stage, data: {}, causes: [] }, stage, level: null, version: null });
const edge = (a: string | number, b: string | number, kind = "promises", valid: Edge["valid"] = null): Edge => ({ kind: kind as EdgeKind, dependent: id(a), on: id(b), pin: null, valid, source: { from: "state", at: "" } });
const stages = (own: readonly OwnView[], edges: readonly Edge[]) => Object.fromEntries([...propagate(own, edges, RULES, ON)].map(([n, e]) => [n.slice(5), e.stage]));

test("a node is done only once every result it promised is, and says which is missing", () => {
  for (const s of ["absent", "proposed", "open", "gone"] as const) assert.equal(stages([view("a", "done"), view("b", "done"), view("c", s)], [edge("a", "b"), edge("a", "c")])["a"], "open", s);
  assert.equal(stages([view("a", "done"), view("b", "done")], [edge("a", "b")])["a"], "done");
  const a = propagate([view("a", "done")], [edge("a", "never")], RULES, ON).get(id("a"))!;
  assert.deepEqual([a.stage, a.own.s, a.standing, a.causes.map((c) => [c.kind, c.about, c.roots])], ["open", "done", "note", [["result-missing", "promises:plan/never", ["plan/never"]]]]);
});
test("a node that is not done keeps its stage, whatever it promised", () => {
  for (const s of ["absent", "proposed", "open", "gone"] as const) assert.equal(stages([view("a", s)], [edge("a", "b")])["a"], s);
});
test("what requires a node with a missing result is blocked, and so is whoever promised that node", () => {
  const got = propagate([view("a", "done"), view("b", "done"), view("c", "open"), view("d", "open")], [edge("a", "b"), edge("b", "c"), edge("d", "a", "requires")], RULES, ON);
  assert.deepEqual(["a", "b", "c", "d"].map((n) => [got.get(id(n))!.stage, got.get(id(n))!.standing]), [["open", "note"], ["open", "note"], ["open", "sound"], ["open", "down"]]);
});
test("a newer result in the place of one that is gone counts, and a promise counts only while it holds", () => {
  const own = [view("a", "done"), view("old", "gone"), view("new", "done")];
  assert.equal(stages(own, [edge("a", "old")])["a"], "open");
  assert.equal(stages(own, [edge("a", "old"), edge("new", "old", "supersedes")])["a"], "done");
  const until = (to: string) => stages(own, [edge("a", "old", "promises", { from: "2026-01-01T00:00:00.000Z", to } as Edge["valid"])])["a"];
  assert.deepEqual([until("2026-01-10T00:00:00.000Z"), until("2026-01-11T00:00:00.000Z")], ["done", "open"]);
});
test("over 2,000 made-up graphs it is the largest set of done nodes whose promises are all in it, in any order", () => {
  let seed = 46;
  const next = (n: number) => { seed = (Math.imul(seed, 1_103_515_245) + 12_345) >>> 0; return (seed >>> 8) % n; };
  let taken = 0;
  for (let g = 0; g < 2_000; g++) {
    const n = 2 + next(5), own = Array.from({ length: n }, (_, i) => view(i, next(4) ? "done" : "open")), pairs = Array.from({ length: next(8) }, () => [next(n), next(n)] as const).filter(([a, b]) => a !== b);
    // Every set of nodes tried, and the union of the ones that hold.
    let most = 0;
    for (let set = 0; set < 1 << n; set++) if (own.every((o, i) => !(set >> i & 1) || o.stage === "done") && pairs.every(([a, b]) => !(set >> a & 1) || set >> b & 1)) most |= set;
    const want = Object.fromEntries(own.map((_, i) => [String(i), most >> i & 1 ? "done" : "open"])), edges = pairs.map(([a, b]) => edge(a, b));
    taken += own.filter((o, i) => o.stage === "done" && !(most >> i & 1)).length;
    for (const [o, e] of [[own, edges], [[...own].reverse(), [...edges].reverse()]] as const) assert.deepEqual(stages(o, e), Object.fromEntries(Object.entries(want)), `graph ${g}`);
  }
  assert.ok(taken > 500, `${taken}`);
});
