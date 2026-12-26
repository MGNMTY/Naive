throw new Error("not written yet: the rules build rule-tests-workers names for this file");
// The build kind's rule (EE-339, D11): the state is the first unmet gate, read in order, and a build has no events.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { EdgeKind, Effective, NodeId } from "../../../../statechart/src/machine.ts";
import { buildState, GATES, REGISTERED } from "./build.ts";

const node = (id: string, done: boolean): Effective => ({
  id: id as NodeId, own: { s: "x", data: null, causes: [] }, stage: done ? "done" : "open", standing: "sound", level: null, capped_by: [], causes: [],
});
const edges = (m: Partial<Record<EdgeKind, Effective[]>>) => (e: EdgeKind) => m[e] ?? [];
const all = { requires: [node("view/D11", true)], contains: [node("path/a.ts", true)], "naive:cites": [node("decision/EE-1", true)] };

test("ready when every gate holds", () => {
  assert.deepEqual(buildState(edges(all)), { s: "ready", data: { gate: null, failing: [] } });
});
test("each gate fails as its own state and names what fails it", () => {
  assert.equal(buildState(edges({ ...all, requires: [node("view/D11", false)] })).s, "unplanned");
  const designed = buildState(edges({ ...all, contains: [node("path/a.ts", true), node("path/b.ts", false)] }));
  assert.equal(designed.s, "designed");
  assert.deepEqual(designed.data.failing, ["path/b.ts"]);
  assert.equal(buildState(edges({ ...all, "naive:cites": [node("decision/EE-1", false)] })).s, "passed");
});
test("the first unmet gate wins, in the table's order", () => {
  const r = buildState(edges({ requires: [node("view/D11", false)], contains: [node("path/b.ts", false)], "naive:cites": [node("decision/EE-1", false)] }));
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

// Gates 4 to 6 (D11 build specs, docs/master/daedalus/models/build-spec/). Written before the bodies: the acceptance tests of
// docs/master/daedalus/builds/d11-gates-4-6.json.
const spec = {
  requires: [node("build-record", true), node("view/D11", true), node("spec/b", true), node("model/build-spec/BuildSpec.cfg", true),
    node("skeleton/abc", true), node("agreed/b", true), node("spec-hash/b", true), node("test/packages/daedalus/scripts/preflight-test.ts", true), node("frozen/b", true)],
  contains: [node("path/a.ts", true)], "naive:cites": [node("decision/EE-1", true)],
};
const without = (id: string) => ({ ...spec, requires: spec.requires.map((n) => n.id === id ? node(id, false) : n) });

test("spec 1: ready only when all six gates hold", () => {
  assert.equal(GATES.length, 6);
  assert.equal(buildState(edges(spec)).s, "ready");
});
test("spec 2: each new gate fails as its own state and names its node", () => {
  const decided = buildState(edges(without("model/build-spec/BuildSpec.cfg")));
  assert.equal(decided.s, "decided");
  assert.deepEqual(decided.data.failing, ["model/build-spec/BuildSpec.cfg"]);
  assert.equal(buildState(edges(without("agreed/b"))).s, "modeled");
  assert.equal(buildState(edges(without("test/packages/daedalus/scripts/preflight-test.ts"))).s, "encoded");
});
test("spec 3: the first unmet gate wins across all six; a later gate's node never fails an earlier gate", () => {
  const r = buildState(edges({ ...without("frozen/b"), requires: without("frozen/b").requires.map((n) => n.id === "spec/b" ? node("spec/b", false) : n) }));
  assert.equal(r.s, "decided");
  assert.deepEqual(r.data.failing, ["spec/b"]);
  assert.equal(buildState(edges({ ...without("frozen/b"), contains: [node("path/a.ts", false)] })).s, "designed");
});
test("spec 4: BuildSpecNoFreeze, a frozen test changed after the skeleton, is encoded and never ready", () => {
  const r = buildState(edges(without("frozen/b")));
  assert.equal(r.s, "encoded");
  assert.equal(r.data.gate, GATES[5].gate);
});
test("spec 5: BuildSpecNoVersion, the spec amended after the skeleton, is modeled until a new skeleton and agreement", () => {
  const r = buildState(edges(without("spec-hash/b")));
  assert.equal(r.s, "modeled");
  assert.deepEqual(r.data.failing, ["spec-hash/b"]);
});
test("spec: the kind lists all seven states", () => {
  const [k] = REGISTERED;
  assert.deepEqual(k!.table.states.map((s) => s.s), ["unplanned", "designed", "passed", "decided", "modeled", "encoded", "ready"]);
});
