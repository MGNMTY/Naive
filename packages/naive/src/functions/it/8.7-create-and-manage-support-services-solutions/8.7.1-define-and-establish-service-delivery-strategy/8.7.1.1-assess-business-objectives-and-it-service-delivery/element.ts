import { E8_1_7_1, E8_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItDeliveryModelDecision, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20868, name: "Assess business objectives and IT service delivery"
// APQC PCF 8.0, element 20868, definition: "Assessing the goals and objectives of IT service delivery and how it contributes to the overall business objectives. Align with the business objectives of the organization."
// Ours, printed from the slots below, name: "Make the assessment of the fit between IT services and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between IT services and the business's goals, so that whether the fit between IT services and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record and the product record. It is held against the goal record. The evidence is stated by it service performance, which activity 8.1.7.1 computes. What was found is stated by the IT delivery model decision. Who judges is stated by the team plan record. What is done about it is stated by the IT delivery model decision. It starts when the intake of a new business is finished or the service catalog changes. It reads the goal, product and service records. It is held to the decision rights record. The IT agent performs it. It records the IT delivery model decision."
export const e8_7_1_1: Element = {
  id: "8.7.1.1", level: 4, parent: E8_7_1,
  pcf_id: 20868,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Service, words: "the fit between IT services and the business's goals" }, {
    of: proposed([{ record: Service }, { record: Product }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    found: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItDeliveryModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
