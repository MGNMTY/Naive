// The roadmap item's rule (D12): the first unmet gate, read in order, and an item has no events.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { EdgeKind, Effective, NodeId } from "../../../../statechart/src/machine.ts";
import { REGISTERED, rollup, roadmapItemState } from "./roadmap-item.ts";

const item = (id: string, done: boolean): Effective => ({
  id: id as NodeId, own: { s: done ? "done" : "building", data: null, causes: [] }, stage: done ? "done" : "open", standing: "sound", level: null, capped_by: [], causes: [],
});
const view = (id: string, s: string): Effective => ({
  id: id as NodeId, own: { s, data: null, causes: [] }, stage: s === "done" ? "done" : "open", standing: "sound", level: null, capped_by: [], causes: [],
});
const edges = (m: Partial<Record<EdgeKind, Effective[]>>) => (e: EdgeKind) => m[e] ?? [];

test("done when it waits on nothing and every view is done", () => {
  assert.deepEqual(roadmapItemState(edges({ "naive:follows": [item("roadmap-item/a", true)], requires: [view("view/B1", "done")] })), { s: "done", data: { gate: null, failing: [] } });
});
test("waiting comes first, and names the items it waits on", () => {
  const r = roadmapItemState(edges({ "naive:follows": [item("roadmap-item/a", false)], requires: [view("view/B1", "undesigned")] }));
  assert.equal(r.s, "waiting");
  assert.deepEqual(r.data.failing, ["roadmap-item/a"]);
});
test("the lowest view level wins, and names the views at it", () => {
  const r = roadmapItemState(edges({ requires: [view("view/B1", "built"), view("view/B2", "gapped"), view("view/B3", "gapped")] }));
  assert.equal(r.s, "gapped");
  assert.deepEqual(r.data.failing, ["view/B2", "view/B3"]);
  assert.equal(roadmapItemState(edges({ requires: [view("view/B1", "building")] })).s, "building");
  assert.equal(roadmapItemState(edges({ requires: [view("view/B1", "built")] })).s, "built");
});
test("an unknown view level counts as undesigned", () => {
  assert.equal(roadmapItemState(edges({ requires: [view("view/X", "whatever")] })).s, "undesigned");
});
test("a milestone is done once what it follows is done; an item that lists nothing is unplanned", () => {
  assert.equal(roadmapItemState(edges({ "naive:follows": [item("roadmap-item/a", true)], requires: [view("milestone/m", "done")] })).s, "done");
  assert.equal(roadmapItemState(edges({ "naive:follows": [item("roadmap-item/a", true)] })).s, "unplanned");
});
test("standing comes before every gate, a person gate after the items it follows, and builds gate building", () => {
  assert.equal(roadmapItemState(edges({ "naive:follows": [item("roadmap-item/a", false)], requires: [view("standing/fixes", "open")] })).s, "standing");
  assert.equal(roadmapItemState(edges({ requires: [view("person/Torian", "open"), view("build/w", "done")] })).s, "waiting-on-person");
  assert.equal(roadmapItemState(edges({ requires: [view("build/w", "open")] })).s, "building");
  assert.equal(roadmapItemState(edges({ requires: [view("decision/EE-1", "open"), view("build/w", "open")] })).s, "undecided");
  assert.equal(roadmapItemState(edges({ requires: [view("design/A5", "open")] })).s, "undesigned");
});
test("the TLC bug path: when an earlier item regresses, the later item shows waiting again, because nothing is stored", () => {
  const later = { requires: [view("view/B2", "done")] };
  assert.equal(roadmapItemState(edges({ ...later, "naive:follows": [item("roadmap-item/a", true)] })).s, "done");
  assert.equal(roadmapItemState(edges({ ...later, "naive:follows": [item("roadmap-item/a", false)] })).s, "waiting");
});
test("a phase takes the earliest state among its items", () => {
  assert.equal(rollup(["done", "built", "gapped"]), "gapped");
  assert.equal(rollup(["done", "done"]), "done");
  assert.equal(rollup([]), "done");
  assert.equal(rollup(["done", "standing"]), "done");
});
test("a roadmap item has no events: every event is refused", () => {
  const [k] = REGISTERED;
  assert.equal(k!.source, "edges");
  assert.equal(k!.stepRaw({ s: "done", data: null, causes: [] }, "merge", {}, { actor: { kind: "person", id: "p", verified: true }, at: "2026-01-01T00:00:00Z" as never, depends: () => [], override: null, party: () => false, admitted: false }).refused?.rule, "no-event");
});

test("Truthful: at every pair of view levels the kind derives an item from what it reads now, whatever it derived before", () => {
  const LEVELS = ["undesigned", "gapped", "building", "built", "done"];
  const [k] = REGISTERED;
  const read = (first: string, second: string) => {
    const derived = (e: Partial<Record<EdgeKind, Effective[]>>): string => k!.derive!(edges(e), "2026-01-01T00:00:00Z" as never).s;
    const one = derived({ requires: [view("view/B1", first)] });
    return [one, derived({ "naive:follows": [item("roadmap-item/one", one === "done")], requires: [view("view/B2", second)] })];
  };
  const pairs = LEVELS.flatMap((first) => LEVELS.map((second) => [first, second] as const));
  // Forward and then back, so each pair is read after a better one and after a worse one.
  for (const [first, second] of [...pairs, ...pairs.toReversed()]) assert.deepEqual(read(first, second), [first, first === "done" ? second : "waiting"], `${first}, ${second}`);
});
