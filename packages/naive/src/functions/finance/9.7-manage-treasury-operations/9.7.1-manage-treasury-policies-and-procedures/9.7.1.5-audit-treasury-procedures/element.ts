import { E9_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10889, name: "Audit treasury procedures"
// APQC PCF 8.0, element 10889, definition: "Auditing the treasury function."
// Ours, printed from the slots below, name: "Make the assessment of the whole routine for handling cash"
// Ours, printed from the slots below, definition: "Make the assessment of the whole routine for handling cash, so that whether the whole routine for handling cash is good enough is known from evidence, and something is done about it. What is looked at is stated by the policy record and the control record. It is held against the policy record. The evidence is stated by the control test record. What was found is stated by the control test record. Who judges is stated by the control test record. What is done about it is stated by the policy record. It starts when the policy record is written. It reads the policy, control and control test records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control test record."
export const e9_7_1_5: Element = {
  id: "9.7.1.5", level: 4, parent: E9_7_1,
  pcf_id: 10889,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the whole routine for handling cash" }, {
    of: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
