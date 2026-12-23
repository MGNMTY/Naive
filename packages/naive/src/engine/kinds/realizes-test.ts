// Tests the `realizes` edge of propagate.ts (EE-354, D14): a module realizes the view that declares it.
//
//   node packages/naive/src/engine/kinds/realizes-test.ts
//
// Each case is a step of docs/master/daedalus/models/realizes/Realizes.tla, run through `propagate` with the real
// rule, which Daedalus's word declares. The view moves, is deleted or is retired, and a build lands; the module reads what its one edge
// brings. Two cases are the model's bug paths: goneonly.cfg (a deleted view reads as a node nothing knows, stage
// absent, and must still orphan the module) and autolink.cfg (the edge never re-pins itself).

import assert from "node:assert/strict";
import { nodeId } from "../../platform/graph/machine.ts";
import type { Cause, Effective, Instant, KindId, NodeId, Sha } from "../../platform/graph/machine.ts";
import { DAEDALUS_WORDS, type DaedalusEdge } from "../../../../daedalus/src/words.ts";
import { edgeRules, propagate } from "../../platform/graph/propagate.ts";
import type { Edge, OwnView } from "../../platform/graph/propagate.ts";

let passed = 0;
const test = (name: string, fn: () => void): void => { fn(); passed++; console.log(`ok ${name}`); };

const AT = "2026-12-17T00:00:00Z" as Instant;
const MODULE: NodeId = nodeId("module" as KindId, "packages/daedalus");
const VIEW: NodeId = nodeId("view" as KindId, "D14");
const RULES = edgeRules<DaedalusEdge>(DAEDALUS_WORDS.words);
const sha = (s: string): Sha => s as Sha;

const module_: OwnView = { id: MODULE, own: { s: "built", data: null, causes: [] }, stage: "done", level: null, version: null };
const view = (o: { version: string; stage?: OwnView["stage"] }): OwnView =>
  ({ id: VIEW, own: { s: "verified", data: null, causes: [] }, stage: o.stage ?? "done", level: null, version: sha(o.version) });
const realizes = (pin: string): Edge<DaedalusEdge> => ({
  kind: "daedalus:realizes", dependent: MODULE, on: VIEW, pin: sha(pin), valid: null, source: { from: "link", at: "module.json" },
});

const read = (own: readonly OwnView[], pin: string): Effective => propagate(own, [realizes(pin)], RULES, AT).get(MODULE) as Effective;
const kinds = (e: Effective): readonly string[] => e.causes.map((c) => `${c.kind}:${c.weight}`);

test("a module built against the view as it is carries nothing", () => {
  const m = read([module_, view({ version: "v0" })], "v0");
  assert.deepEqual(kinds(m), []);
  assert.equal(m.standing, "sound");
});

test("the view moves past the module's pin, and the module goes stale with the view as its root", () => {
  const m = read([module_, view({ version: "v1" })], "v0");
  assert.deepEqual(kinds(m), ["stale:note"]);
  assert.deepEqual((m.causes[0] as Cause).roots, [VIEW]);
  assert.equal(m.standing, "note");
});

test("goneonly.cfg: a view deleted from main reads as a node nothing knows, and the module is orphaned", () => {
  const m = read([module_], "v0");
  assert.deepEqual(kinds(m), ["orphaned:impaired"]);
  assert.equal(m.standing, "impaired");
});

test("a retired view orphans the module too", () => {
  const m = read([module_, view({ version: "v0", stage: "gone" })], "v0");
  assert.deepEqual(kinds(m), ["orphaned:impaired"]);
});

test("a build lands against the moved view and declares the new pin, and the module is sound again", () => {
  const own = [module_, view({ version: "v1" })];
  assert.deepEqual(kinds(read(own, "v0")), ["stale:note"]);
  assert.deepEqual(kinds(read(own, "v1")), []);
});

test("autolink.cfg: the edge is declared only, so nothing but a build moves its pin", () => {
  const row = RULES["daedalus:realizes"];
  assert.equal(row.link, "declared-only");
  assert.equal(row.acyclic, true);
  assert.equal(row.level_slack, null);
});

console.log(`${passed} passed`);
