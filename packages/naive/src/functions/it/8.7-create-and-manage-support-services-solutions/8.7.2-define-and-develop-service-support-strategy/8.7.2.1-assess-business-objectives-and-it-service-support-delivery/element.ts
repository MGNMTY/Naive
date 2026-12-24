import { E8_7_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSupportModelDecision } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20874, name: "Assess business objectives and IT service support delivery"
// APQC PCF 8.0, element 20874, definition: "Assessing the goals of IT service support delivery and how it aligns to contribute to the overall business objectives."
// Ours, printed from the slots below, name: "Make the assessment of the fit between IT support and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between IT support and the business's goals, so that whether the fit between IT support and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the support policy record and the service record. It is held against the goal record. The evidence is stated by the support case record. What was found is stated by the IT support model decision. Who judges is stated by the team plan record. What is done about it is stated by the IT support model decision. It starts when the first service request is made or support load crosses a line. It reads the product, service and support case records. The IT agent performs it. It records the IT support model decision."
export const e8_7_2_1: Element = {
  id: "8.7.2.1", level: 4, parent: E8_7_2,
  pcf_id: 20874,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportPolicy, words: "the fit between IT support and the business's goals" }, {
    of: proposed([{ record: SupportPolicy }, { record: Service }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    found: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSupportModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to contribute to the overall business objectives", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
