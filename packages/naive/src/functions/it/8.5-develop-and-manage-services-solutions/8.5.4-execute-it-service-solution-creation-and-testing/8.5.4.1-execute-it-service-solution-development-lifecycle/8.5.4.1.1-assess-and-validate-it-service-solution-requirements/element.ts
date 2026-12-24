import { E8_5_4_1, E8_5_4_1_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../../records/types/activity-assignments.record.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 20810, name: "Assess and validate IT service/solution requirements"
// APQC PCF 8.0, element 20810, definition: "Evaluating and validating the requirements and needs of IT service/solution."
// Ours, printed from the slots below, name: "Carry out the assessment of the list of what new software must do"
// Ours, printed from the slots below, definition: "Carry out the assessment of the list of what new software must do, so that whether the list of what new software must do is good enough is known from evidence, and something is done about it. What is looked at is stated by the requirement record. It is held against the product record. The evidence is stated by the bug record and the product record. What was found is stated by a change request that task 8.5.4.1.1 raises. Who judges is stated by the activity assignments record. What is done about it is stated by the requirement record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, product and bug records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_1: Element = {
  id: "8.5.4.1.1", level: 5, parent: E8_5_4_1,
  pcf_id: 20810,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Requirement, words: "the list of what new software must do" }, {
    of: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    against: proposed({ record: Product }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Bug }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
