throw new Error("not written yet: the rules build rule-tests-structure names for this file");
// The element kind (B1, D2): derived from its slot nodes, the weakest slot wins, and it refuses every event.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Effective, KindId, NodeId } from "../../../../statechart/src/machine.ts";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { nodeId } from "../../../../statechart/src/machine.ts";
import { REGISTERED } from "./index.ts";
import { element, elementState } from "./element.ts";

const slot = (key: string, s: string, kind = "element-slot"): Effective => ({
  id: nodeId(kind as KindId, key), own: { s, data: {}, causes: [] }, stage: "open", causes: [], standing: "sound", level: null, capped_by: [],
});
const of = (...xs: Effective[]) => elementState((e) => (e === "contains" ? xs : []));

test("the kind is registered and derived", () => {
  assert.equal(REGISTERED.get("element" as KindId)?.source, "edges");
  assert.deepEqual(kindProblems(REGISTERED).filter((p) => p.startsWith("element:")), []);
  assert.equal(REGISTERED.get("element" as KindId)?.stepRaw({ s: "hole", data: {}, causes: [] }, "declare", {}, { actor: { kind: "person", id: "p", verified: true }, at: "" as never, depends: () => [], override: null, party: () => false, admitted: false }).moved, false);
});

test("the weakest slot wins", () => {
  assert.equal(of(slot("1/a", "verified"), slot("1/b", "absent")).s, "hole");
  assert.equal(of(slot("1/a", "verified"), slot("1/b", "proposed"), slot("1/c", "declared")).s, "proposed");
  assert.equal(of(slot("1/a", "verified"), slot("1/b", "declared")).s, "declared");
  assert.equal(of(slot("1/a", "verified"), slot("1/b", "verified")).s, "verified");
  assert.deepEqual(of(slot("1/a", "absent"), slot("1/b", "proposed")).data.holes, ["element-slot/1/a" as NodeId]);
});

test("an element with no slot nodes is a hole, and nodes of other kinds are not slots", () => {
  assert.equal(of().s, "hole");
  assert.equal(of(slot("1/a", "verified"), slot("x", "absent", "route")).s, "verified");
  assert.equal(element.states.verified.stage, "done");
});
