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

const STATES = ["absent", "proposed", "declared", "verified"] as const;
/** Every list of slot states up to three long, the empty list first. */
const LISTS: readonly (readonly string[])[] = [0, 1, 2].reduce<string[][]>((lists) => [[], ...lists.flatMap((l) => STATES.map((s) => [...l, s]))], [[]]);
const derived = (states: readonly string[]): string =>
  element.derive((e) => (e === "contains" ? states.map((s, i) => slot(`9.1.1/s${i}`, s)) : []), "" as never).s;

test("ElementVerifiedOnlyWhenAll: an element is verified when it has slots and every one is verified, and never else", () => {
  assert.equal(LISTS.length, 1 + 4 + 16 + 64);
  for (const l of LISTS) assert.equal(derived(l) === "verified", l.length > 0 && l.every((s) => s === "verified"), l.join(", ") || "no slot");
});

test("ElementHoleWhenAnyAbsent: an element is a hole when a slot is absent or it has none, and never else", () => {
  for (const l of LISTS) assert.equal(derived(l) === "hole", l.length === 0 || l.includes("absent"), l.join(", ") || "no slot");
});

test("ElementHoleWhenAnyAbsent: the element names each absent slot", () => {
  const { data } = element.derive((e) => (e === "contains" ? [slot("9.1.1/inputs", "absent"), slot("9.1.1/outputs", "verified"), slot("9.1.1/purpose", "absent")] : []), "" as never);
  assert.deepEqual(data.holes, ["element-slot/9.1.1/inputs", "element-slot/9.1.1/purpose"]);
});
