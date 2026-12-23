import { E8_5_4_1, E8_5_4_1_3, E8_5_4_1_4, E8_5_4_1_5, E8_5_4_1_6 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../../records/types/activity-assignments.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 20814, name: "Execute IT service/solution validation"
// APQC PCF 8.0, element 20814, definition: "Validating that the proposed IT service/solution is feasible and provides the needed services for the customer."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between finished software and what customers need"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between finished software and what customers need, so that whether the fit between finished software and what customers need is good enough is known from evidence, and something is done about it. What is looked at is stated by a change request that task 8.5.4.1.4 raises. It is held against the requirement record and the product record. The evidence is stated by a change request that task 8.5.4.1.3 raises. What was found is stated by a change request that task 8.5.4.1.5 raises. Who judges is stated by the activity assignments record. What is done about it is stated by a change request that task 8.5.4.1.6 raises. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement and product records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_5: Element = {
  id: "8.5.4.1.5", level: 5, parent: E8_5_4_1,
  pcf_id: 20814,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Requirement, words: "the fit between finished software and what customers need" }, {
    of: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_4 }, TEMPLATE_DRAFT),
    against: proposed([{ record: Requirement }, { record: Product }], TEMPLATE_DRAFT),
    evidence: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
    found: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
