import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_1, E5_1_1_2, E5_3_4 } from "../../../handles.ts";
import { DeliveryDirectionDecision, EngagementMargin, EngagementMarginComputation, Founder, ServicePerformance, ServicePerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 20030, name: "Manage service delivery development and direction"
// APQC PCF 8.0, element 20030, definition: "Providing guidance of resources to ensure that the development and direction of service delivery is in line with customer needs."
// Ours, printed from the slots below, name: "Make the decision about which services to grow, change or retire"
// Ours, printed from the slots below, definition: "Make the decision about which services to grow, change or retire, so that the choice about which services to grow, change or retire is made once, by the one who may make it, for reasons that can be read later. The question is stated by the delivery direction decision. What could be chosen is stated by the service offer record. The options are judged by the goal record. What is known about each option is stated by service performance, which process 5.3.4 computes, engagement margin, which activity 5.1.1.2 computes and the survey response record. Who may decide is stated by the decision rights record. What follows from it is stated by the delivery direction decision. It starts when the engagement margin record is written. It reads the goal, service offer, service performance, engagement margin and survey records. It is held to the decision rights record. The founder performs it. It records the delivery direction decision."
export const e5_1_1_3: Element = {
  id: "5.1.1.3", level: 4, parent: E5_1_1,
  pcf_id: 20030,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ServiceOffer, words: "which services to grow, change or retire" }, {
    question: proposed({ decision: DeliveryDirectionDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ServicePerformanceComputation, from: E5_3_4 }, { computed: EngagementMarginComputation, from: E5_1_1_2 }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: DeliveryDirectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryDirectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServicePerformance, place: "inside" },
    { record: EngagementMargin, place: "inside" },
    { record: Survey, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the development", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
