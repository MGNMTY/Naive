import { E6_3_4, E6_3_4_4_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceQuality, ServiceQualityComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10323, name: "Ensure quality of service"
// APQC PCF 8.0, element 10323, definition: "Guaranteeing the quality of service provided to customers. Identify the successful and unsuccessful orders along with the service failures. Collect customer feedback. Process the feedback to ensure the quality of service in the future."
// Ours, printed from the slots below, name: "Make the assessment of the service done on customers' products"
// Ours, printed from the slots below, definition: "Make the assessment of the service done on customers' products, so that whether the service done on customers' products is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record and the service offer record. The evidence is stated by the support case record and the survey response record. What was found is stated by service quality, which task 6.3.4.4.4 computes. Who judges is stated by nothing, because code works the quality out and nobody is named to judge it. What is done about it is stated by nothing, because no record says what follows when service falls short. It starts when the support case record is written. It reads the support case, survey response and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the survey and survey response records. It computes service quality."
export const e6_3_4_4: Element = {
  id: "6.3.4.4", level: 4, parent: E6_3_4,
  pcf_id: 10323,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.49), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "the service done on customers' products" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    found: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the quality out and nobody is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when service falls short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation },
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the quality of service in the future", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
