import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_2, E5_2_1_5, E5_2_3_1 } from "../../../handles.ts";
import { CoverCapacityGapDecision, DeliveryTrainingRequest, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation, SkillGap, SkillGapComputation } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 20046, name: "Determine availability of skills to deliver on current and forecast customer orders"
// APQC PCF 8.0, element 20046, definition: "Identifying what skillset is necessary for the delivery of opportunities. Determine the forecast of customer orders based upon those skillsets and the resources available."
// Ours, printed from the slots below, name: "Make the assessment of the set of skills on hand for work ordered and expected"
// Ours, printed from the slots below, definition: "Make the assessment of the set of skills on hand for work ordered and expected, so that whether the set of skills on hand for work ordered and expected is good enough is known from evidence, and something is done about it. What is looked at is stated by the skill record and the people record. It is held against service demand, which activity 5.2.1.2 computes, the service offer record and the service engagement record. The evidence is stated by the skill record. What was found is stated by skill gap, which activity 5.2.1.5 computes. Who judges is stated by nothing, because code works the figure out and no record names a person who judges it. What is done about it is stated by the cover capacity gap decision and a delivery training request that activity 5.2.3.1 raises. It starts when the service demand record is written. It reads the service demand, service offer, service engagement, skill and people records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes skill gap."
export const e5_2_1_5: Element = {
  id: "5.2.1.5", level: 4, parent: E5_2_1,
  pcf_id: 20046,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Skill, words: "the set of skills on hand for work ordered and expected" }, {
    of: proposed([{ record: Skill }, { record: People }], TEMPLATE_DRAFT),
    against: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { record: ServiceOffer }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Skill }, TEMPLATE_DRAFT),
    found: proposed({ computed: SkillGapComputation, from: E5_2_1_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figure out and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed([{ decision: CoverCapacityGapDecision }, { request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SkillGap, type: "computed", place: "inside", by: SkillGapComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver on current and forecast customer orders", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
