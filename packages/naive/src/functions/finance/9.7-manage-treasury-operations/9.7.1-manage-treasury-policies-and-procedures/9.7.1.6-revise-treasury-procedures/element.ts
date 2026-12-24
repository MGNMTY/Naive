import { E9_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10890, name: "Revise treasury procedures"
// APQC PCF 8.0, element 10890, definition: "Reassessing all treasury procedures based on audit findings."
// Ours, printed from the slots below, name: "Make each change to the routine for handling cash"
// Ours, printed from the slots below, definition: "Make each change to the routine for handling cash, so that the routine for handling cash is altered on purpose, and what depended on the old way still works. What is altered is stated by the policy record. Why it is made is stated by the control test record. Whom and what it touches is stated by the policy record and the people record. What could go wrong is stated by nothing, because no record says what a new routine could upset. How it is undone is stated by the policy record. It is approved only by the decision rights record. That it took hold is shown by the control test record. It starts when the control test record is written. It reads the policy and control test records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_7_1_6: Element = {
  id: "9.7.1.6", level: 4, parent: E9_7_1,
  pcf_id: 10890,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Policy, words: "the routine for handling cash" }, {
    from_to: proposed({ record: Policy }, TEMPLATE_DRAFT),
    reason: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Policy }, { record: People }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a new routine could upset" }, TEMPLATE_DRAFT),
    back: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
