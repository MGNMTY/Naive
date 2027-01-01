/**
 * The words of OMG Essence 1.2 for the seven main things stay the standard's (EE-788, EE-798): one changed word fails here.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { KERNEL } from "./the-kernel.ts";

test("every state description and checklist item of the seven main things is the standard's, word for word", () => {
  assert.deepEqual(KERNEL.map((t) => [t.name, t.states.flatMap((s) => s.checkListItem).length]),
    [["Stakeholders", 19], ["Opportunity", 24], ["Requirements", 34], ["Software System", 31], ["Team", 33], ["Work", 39], ["Way-of-Working", 27]]);
  // One line for each thing, state and item, taken by a program from the text of formal/18-10-02, clause 8.
  const lines = KERNEL.flatMap((t) => [`= ${t.name}|${t.section}|${t.table}`, ...t.states.flatMap((s) => [`# ${s.name}|${s.description}`, ...s.checkListItem])]);
  assert.equal(createHash("sha256").update(`${lines.join("\n")}\n`).digest("hex"), "53eb96b5eb017d4ce427066094a3bce8d618b0833d96b601b5030c254306a62a");
});
