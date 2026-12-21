// Every element declaration as nodes on the machine (B1, D2): a slot's tag reads back as its state through the slot
// kind's table, a level 1 slot a proof claims to verify reads declared, and all 2,018 elements get a state.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hole, open, proposed, type Element } from "./element.ts";
import { elementNodes, SLOT_NAMES, slotNodeOf, stateCounts } from "./element-nodes.ts";
import { pcfElements } from "./pcf-elements.ts";
import { elementId } from "../../core/element-id.ts";

const base = (level: 1 | 3): Element => open({ id: level === 1 ? "9" : "9.1.1", level, parent: elementId(level === 1 ? "0" : "9.1"), pcf_id: null });

test("each tag reads back as its state", () => {
  const e: Element = {
    ...base(3),
    verb: { generic: proposed("create", "model", 0.9), content: "develop" },
    outputs: { _tag: "Verified", value: [], method: "producer" },
    inputs: { _tag: "Verified", value: [], method: "person" },
  };
  assert.equal(slotNodeOf(e, "trigger").state, "absent");
  assert.equal(slotNodeOf(e, "verb.generic").state, "proposed");
  assert.equal(slotNodeOf(e, "verb.content").state, "declared");
  assert.equal(slotNodeOf(e, "outputs").state, "verified");
  assert.equal(slotNodeOf(e, "inputs").data.method, "person");
  assert.equal(slotNodeOf(e, "outputs").node, "element-slot/9.1.1/outputs");
});

test("a level 1 slot a proof claims to verify reads declared, with the refusal kept", () => {
  const e: Element = { ...base(1), outputs: { _tag: "Verified", value: [], method: "producer" }, inputs: { _tag: "Verified", value: [], method: "person" } };
  const outputs = slotNodeOf(e, "outputs");
  assert.equal(outputs.state, "declared");
  assert.match(outputs.refused ?? "", /level 1 contract/);
  assert.equal(slotNodeOf(e, "inputs").state, "verified");
});

test("the element is the weakest of its slots", () => {
  const all = Object.fromEntries(SLOT_NAMES.filter((s) => !s.startsWith("verb.")).map((s) => [s, { _tag: "Verified", value: s === "mechanism" ? { role: "r", place: "inside" } : s === "trigger" ? { kind: "event", ref: "x" } : s === "purpose" ? "p" : [], method: "producer" }]));
  const done = { ...base(3), ...all, verb: { generic: { _tag: "Verified", value: "create", method: "producer" }, content: { _tag: "Verified", value: "develop", method: "producer" } } } as Element;
  assert.equal(elementNodes(done).state, "verified");
  assert.equal(elementNodes({ ...done, purpose: "p" }).state, "declared");
  assert.equal(elementNodes({ ...done, purpose: proposed("p", "model") }).state, "proposed");
  assert.equal(elementNodes({ ...done, purpose: hole("open") }).state, "hole");
  assert.equal(elementNodes(done).node, "element/9.1.1");
});

test("every element of the tree is a node with a state, and every slot one too", () => {
  const c = stateCounts(pcfElements);
  assert.equal(Object.values(c.elements).reduce((a, b) => a + b, 0), pcfElements.length);
  assert.equal(Object.values(c.slots).reduce((a, b) => a + b, 0), pcfElements.length * SLOT_NAMES.length);
  assert.equal(c.refused, 0);
});
