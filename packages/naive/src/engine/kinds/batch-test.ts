// The batch kind and its regroup rule (the APQC fold design, sections 2.4 and 6.3). The last two tests walk the
// whole state space of the TLC-checked model, docs/design/models/apqc-fold/BatchSession.tla, in TypeScript: once
// with the regroup guarded by `regroupProblems`, where both invariants hold and the derived batch state agrees with
// the model's in every state, and once with the model's bug config, BatchSessionRegroupAll.cfg, where a done batch
// changes. So a change that weakens the rule back to "regroup everything" fails here.
//
//   node packages/naive/src/engine/kinds/batch-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import type { EdgeKind, Effective, Instant, NodeId } from "../../platform/graph/machine.ts";
import { kindProblems } from "../../platform/graph/machine.ts";
import { graphStates, type OwnView } from "../../platform/graph/propagate.ts";
import { REGISTERED, batchEdges, batchId, batchState, regroupProblems, type Grouping } from "./batch.ts";
import { REGISTERED as DECISION } from "./decision.ts";

const decision = (id: string, s: string): Effective => ({
  id: `decision/${id}` as NodeId, own: { s, data: {}, causes: [] }, stage: s === "decided" ? "done" : s === "withdrawn" ? "gone" : s === "absent" ? "absent" : "open",
  causes: [], standing: "sound", level: null, capped_by: [],
});
const edges = (m: Partial<Record<EdgeKind, Effective[]>>) => (e: EdgeKind) => m[e] ?? [];

test("the batch is a derived kind with no events, and the tables break no rule", () => {
  const [k] = REGISTERED;
  assert.equal(k!.source, "edges");
  const out = k!.stepRaw({ s: "ready", data: null, causes: [] }, "close", {}, { actor: { kind: "person", id: "p", verified: true }, at: "2026-01-01T00:00:00Z" as Instant, depends: () => [], override: null, party: () => false, admitted: false });
  assert.equal(out.refused?.rule, "no-event");
  assert.deepEqual(kindProblems(new Map([...REGISTERED, ...DECISION].map((x) => [x.id, x]))), []);
});

test("ready when every decision before it is settled and one of its own is open", () => {
  const r = batchState(edges({ requires: [decision("d1", "decided")], contains: [decision("d2", "open"), decision("d3", "decided")] }));
  assert.equal(r.s, "ready");
  assert.deepEqual(r.data.open, ["decision/d2"]);
});
test("locked while a decision before it is open, and it names the decision", () => {
  const r = batchState(edges({ requires: [decision("d1", "open")], contains: [decision("d2", "open")] }));
  assert.equal(r.s, "locked");
  assert.deepEqual(r.data.waiting, ["decision/d1"]);
});
test("locked while none of its decisions is open yet, because no workflow has asked them", () => {
  assert.equal(batchState(edges({ contains: [decision("d2", "absent")] })).s, "locked");
});
test("done when every decision in it is decided, withdrawn or deferred", () => {
  assert.equal(batchState(edges({ contains: [decision("d1", "decided"), decision("d2", "withdrawn"), decision("d3", "deferred")] })).s, "done");
  assert.equal(batchState(edges({ contains: [decision("d1", "decided"), decision("d2", "open")] })).s, "ready");
});
test("a batch with no decision is never done", () => {
  assert.equal(batchState(edges({})).s, "locked");
});

test("graphStates derives each batch from the edges one grouping gives", () => {
  const kinds = new Map(REGISTERED.map((k) => [k.id, k]));
  const view = (id: string, s: string): OwnView => ({ id: `decision/${id}` as NodeId, own: { s, data: {}, causes: [] }, stage: s === "decided" ? "done" : "open", level: null, version: null });
  const grouping: Grouping = { d1: 1, d2: 2, d3: 2, d4: 3 };
  const read = (states: Record<string, string>): string[] => {
    const g = graphStates({ own: Object.entries(states).map(([d, s]) => view(d, s)), edges: batchEdges("venture-a", grouping), kinds, on: "2026-12-14T00:00:00Z" as Instant });
    return [1, 2, 3].map((n) => g.get(batchId("venture-a", n))!.own.s);
  };
  assert.deepEqual(read({ d1: "open", d2: "open", d3: "open", d4: "open" }), ["ready", "locked", "locked"]);
  assert.deepEqual(read({ d1: "decided", d2: "decided", d3: "open", d4: "open" }), ["done", "ready", "locked"]);
  assert.deepEqual(read({ d1: "decided", d2: "decided", d3: "deferred", d4: "open" }), ["done", "done", "ready"]);
  assert.equal(batchId("venture-a", 2), "batch/venture-a/2");
});

// The regroup rule, on the paths TLC found.
const chain = (d: string): readonly string[] => ({ d2: ["d1"], d3: ["d1", "d2"] } as Record<string, string[]>)[d] ?? [];
test("the bug path: d1 is answered, so batch 1 is done, and a regroup that moves d2 into it is refused", () => {
  const before: Grouping = { d1: 1, d2: 2, d3: 3 };
  const problems = regroupProblems(before, { d1: 1, d2: 1, d3: 2 }, (d) => d === "d1", chain);
  assert.equal(problems.length, 1);
  assert.match(problems[0]!, /d2: it is not settled and batch 1 is done/);
});
test("freezing only the settled decisions is not enough: a new decision put into a done batch is refused", () => {
  const before: Grouping = { d1: 1, d2: 2 };
  const problems = regroupProblems(before, { d1: 1, d4: 1, d2: 2 }, (d) => d === "d1", chain);
  assert.match(problems.join("\n"), /d4: it is not settled and batch 1 is done/);
});
test("a settled decision keeps its batch, and order holds", () => {
  const before: Grouping = { d1: 1, d2: 2, d3: 3 };
  assert.match(regroupProblems(before, { d1: 2, d2: 2, d3: 3 }, (d) => d === "d1", chain).join("\n"), /d1: a person settled it in batch 1/);
  assert.match(regroupProblems(before, { d1: 1, d2: 3, d3: 2 }, () => false, chain).join("\n"), /d3: it sits in batch 2, before batch 3, which holds d2/);
});
test("a regroup of the locked and ready batches alone passes", () => {
  assert.deepEqual(regroupProblems({ d1: 1, d2: 2, d3: 3 }, { d1: 1, d2: 2, d3: 2 }, (d) => d === "d1", chain), []);
});

// BatchSession.tla, state for state. D = B = {1, 2, 3}; d depends on every decision with a smaller number.
interface ModelState { readonly batchOf: readonly number[]; readonly answered: readonly boolean[]; readonly doneSeen: readonly (readonly number[])[] }
const D = [0, 1, 2];
const B = [1, 2, 3];
const name = (d: number): string => `d${d + 1}`;
const groupingOf = (f: readonly number[]): Grouping => Object.fromEntries(D.map((d) => [name(d), f[d]!]));
const members = (f: readonly number[], b: number): number[] => D.filter((d) => f[d] === b);
const isDone = (f: readonly number[], a: readonly boolean[], b: number): boolean => members(f, b).length > 0 && members(f, b).every((d) => a[d]);
const isReady = (f: readonly number[], a: readonly boolean[], b: number): boolean => B.every((c) => c >= b || members(f, c).length === 0 || isDone(f, a, c));
const ordered = (f: readonly number[]): boolean => D.every((d) => D.every((e) => e >= d || f[e]! <= f[d]!));
const modelChain = (d: string): readonly string[] => D.filter((e) => e < Number(d.slice(1)) - 1).map(name);
const ALL: readonly (readonly number[])[] = B.flatMap((x) => B.flatMap((y) => B.map((z) => [x, y, z])));

function walk(freeze: boolean): { states: ModelState[]; broken: ModelState[] } {
  const start: ModelState = { batchOf: [1, 2, 3], answered: [false, false, false], doneSeen: [[], [], []] };
  const key = (s: ModelState): string => JSON.stringify(s);
  const seen = new Map<string, ModelState>([[key(start), start]]);
  const queue = [start];
  while (queue.length) {
    const s = queue.shift()!;
    const next: ModelState[] = [];
    for (const d of D) {
      if (s.answered[d] || !isReady(s.batchOf, s.answered, s.batchOf[d]!) || !D.every((e) => e >= d || s.answered[e])) continue;
      const answered = s.answered.map((x, i) => x || i === d);
      const doneSeen = B.map((b, i) => (s.doneSeen[i]!.length === 0 && isDone(s.batchOf, answered, b) ? members(s.batchOf, b) : s.doneSeen[i]!));
      next.push({ batchOf: s.batchOf, answered, doneSeen });
    }
    for (const f of ALL) {
      if (!ordered(f) || JSON.stringify(f) === JSON.stringify(s.batchOf)) continue;
      if (freeze && regroupProblems(groupingOf(s.batchOf), groupingOf(f), (d) => s.answered[Number(d.slice(1)) - 1]!, modelChain).length) continue;
      next.push({ batchOf: f, answered: s.answered, doneSeen: s.doneSeen });
    }
    for (const n of next) if (!seen.has(key(n))) { seen.set(key(n), n); queue.push(n); }
  }
  const states = [...seen.values()];
  const doneNeverChanges = (s: ModelState): boolean => B.every((b, i) => s.doneSeen[i]!.length === 0 || JSON.stringify(members(s.batchOf, b)) === JSON.stringify(s.doneSeen[i]));
  return { states, broken: states.filter((s) => !doneNeverChanges(s)) };
}

test("BatchSession.cfg: under regroupProblems both invariants hold, and the derived state is the model's", () => {
  const { states, broken } = walk(true);
  assert.ok(states.length > 10, `${states.length} states`);
  assert.deepEqual(broken, []);
  assert.ok(states.every((s) => ordered(s.batchOf)));
  const kinds = new Map(REGISTERED.map((k) => [k.id, k]));
  for (const s of states) {
    const own: OwnView[] = D.map((d) => ({ id: `decision/${name(d)}` as NodeId, own: { s: s.answered[d] ? "decided" : "open", data: {}, causes: [] }, stage: s.answered[d] ? "done" : "open", level: null, version: null }));
    const g = graphStates({ own, edges: batchEdges("v", groupingOf(s.batchOf)), kinds, on: "2026-12-14T00:00:00Z" as Instant });
    for (const b of B) {
      if (!members(s.batchOf, b).length) continue;
      const want = isDone(s.batchOf, s.answered, b) ? "done" : isReady(s.batchOf, s.answered, b) ? "ready" : "locked";
      assert.equal(g.get(batchId("v", b))?.own.s, want, JSON.stringify({ s, b }));
    }
  }
});

test("BatchSessionRegroupAll.cfg: regrouping everything changes a done batch", () => {
  const { broken } = walk(false);
  assert.ok(broken.length > 0);
  // TLC's trace: d1 answered so batch 1 is done with {d1}, then the regroup moves d2 into batch 1.
  assert.ok(broken.some((s) => s.answered[0] && !s.answered[1] && s.batchOf[0] === 1 && s.batchOf[1] === 1 && JSON.stringify(s.doneSeen[0]) === "[0]"));
});
