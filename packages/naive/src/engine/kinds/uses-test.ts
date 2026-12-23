// Tests the `uses` edge of propagate.ts (EE-379, EE-437): a consumer declares a pinned `uses` edge to a capability or interface member.
//
//   node packages/naive/src/engine/kinds/uses-test.ts

import assert from "node:assert/strict";
import { nodeId } from "../../platform/graph/machine.ts";
import type { Cause, Effective, Instant, KindId, NodeId, Sha } from "../../platform/graph/machine.ts";
import { DAEDALUS_WORDS, type DaedalusEdge } from "../../../../daedalus/src/words.ts";
import { edgeRules, propagate } from "../../platform/graph/propagate.ts";
import type { Edge, OwnView } from "../../platform/graph/propagate.ts";

let passed = 0;
const test = (name: string, fn: () => void): void => { fn(); passed++; console.log(`ok ${name}`); };

const AT = "2026-12-20T00:00:00Z" as Instant;
const CONSUMER: NodeId = nodeId("view" as KindId, "B6");
const CAPABILITY: NodeId = nodeId("capability" as KindId, "rule/placement");
const RULES = edgeRules<DaedalusEdge>(DAEDALUS_WORDS.words);
const sha = (s: string): Sha => s as Sha;

const consumer_: OwnView = { id: CONSUMER, own: { s: "designed", data: null, causes: [] }, stage: "done", level: null, version: null };
const capability = (o: { version: string; stage?: OwnView["stage"] }): OwnView =>
  ({ id: CAPABILITY, own: { s: "released", data: null, causes: [] }, stage: o.stage ?? "done", level: null, version: sha(o.version) });
const uses = (pin: string): Edge<DaedalusEdge> => ({
  kind: "daedalus:uses", dependent: CONSUMER, on: CAPABILITY, pin: sha(pin), valid: null, source: { from: "link", at: "interface.json" },
});

const read = (own: readonly OwnView[], pin: string): Effective => propagate(own, [uses(pin)], RULES, AT).get(CONSUMER) as Effective;
const kinds = (e: Effective): readonly string[] => e.causes.map((c) => `${c.kind}:${c.weight}`);

test("uses edge pinned to the current member hash stays sound", () => {
  const m = read([consumer_, capability({ version: "a1b2c3d4e5f6" })], "a1b2c3d4e5f6");
  assert.deepEqual(kinds(m), []);
  assert.equal(m.standing, "sound");
});

test("uses edge becomes stale when the target member hash moves past the consumer's pin", () => {
  const m = read([consumer_, capability({ version: "f6e5d4c3b2a1" })], "a1b2c3d4e5f6");
  assert.deepEqual(kinds(m), ["stale:note"]);
  assert.deepEqual((m.causes[0] as Cause).roots, [CAPABILITY]);
  assert.equal(m.standing, "note");
});

test("uses edge orphans the consumer when the target capability is absent or gone", () => {
  const absent = read([consumer_], "a1b2c3d4e5f6");
  assert.deepEqual(kinds(absent), ["orphaned:impaired"]);
  assert.equal(absent.standing, "impaired");

  const gone = read([consumer_, capability({ version: "a1b2c3d4e5f6", stage: "gone" })], "a1b2c3d4e5f6");
  assert.deepEqual(kinds(gone), ["orphaned:impaired"]);
  assert.equal(gone.standing, "impaired");
});

test("uses edge is declared-only and acyclic", () => {
  const row = RULES["daedalus:uses"];
  assert.equal(row.link, "declared-only");
  assert.equal(row.acyclic, true);
});

console.log(`${passed} tests passed`);
