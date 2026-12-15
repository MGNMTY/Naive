// The build kind's rule (EE-339, D11): the state is the first unmet gate, read in order, and a build has no events.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { EdgeKind, Effective, NodeId } from "../../platform/graph/machine.ts";
import { buildState, GATES, REGISTERED } from "./build.ts";

const node = (id: string, done: boolean): Effective => ({
  id: id as NodeId, own: { s: "x", data: null, causes: [] }, stage: done ? "done" : "open", standing: "sound", level: null, capped_by: [], causes: [],
});
const edges = (m: Partial<Record<EdgeKind, Effective[]>>) => (e: EdgeKind) => m[e] ?? [];
const all = { requires: [node("view/D11", true)], contains: [node("path/a.ts", true)], cites: [node("decision/EE-1", true)] };

test("ready when every gate holds", () => {
  assert.deepEqual(buildState(edges(all)), { s: "ready", data: { gate: null, failing: [] } });
});
test("each gate fails as its own state and names what fails it", () => {
  assert.equal(buildState(edges({ ...all, requires: [node("view/D11", false)] })).s, "unplanned");
  const designed = buildState(edges({ ...all, contains: [node("path/a.ts", true), node("path/b.ts", false)] }));
  assert.equal(designed.s, "designed");
  assert.deepEqual(designed.data.failing, ["path/b.ts"]);
  assert.equal(buildState(edges({ ...all, cites: [node("decision/EE-1", false)] })).s, "passed");
});
test("the first unmet gate wins, in the table's order", () => {
  const r = buildState(edges({ requires: [node("view/D11", false)], contains: [node("path/b.ts", false)], cites: [node("decision/EE-1", false)] }));
  assert.equal(r.s, "unplanned");
  assert.equal(r.data.gate, GATES[0].gate);
});
test("the TLC bug path: a new uncovered path after ready makes it designed again, because nothing is stored", () => {
  assert.equal(buildState(edges(all)).s, "ready");
  assert.equal(buildState(edges({ ...all, contains: [...all.contains, node("path/new.ts", false)] })).s, "designed");
});
test("a build has no events: every event is refused", () => {
  const [k] = REGISTERED;
  assert.equal(k!.source, "edges");
  assert.equal(k!.stepRaw({ s: "ready", data: null, causes: [] }, "merge", {}, { actor: { kind: "person", id: "p", verified: true }, at: "2026-01-01T00:00:00Z" as never, depends: () => [], override: null, party: () => false, admitted: false }).refused?.rule, "no-event");
});
