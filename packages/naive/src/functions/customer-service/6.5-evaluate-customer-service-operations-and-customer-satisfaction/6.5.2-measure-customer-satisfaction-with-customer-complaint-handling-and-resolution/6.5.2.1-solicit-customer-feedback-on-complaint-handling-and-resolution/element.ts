import { E6_5_2, E6_5_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AnswerClusterDecision, ComplaintSatisfactionComputation, CustomerServiceAgent } from "../../../../shared/owed.ts";
import { Consent } from "../../../../../records/types/consent.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 11236, name: "Solicit customer feedback on complaint handling and resolution"
// APQC PCF 8.0, element 11236, definition: "Requesting customer feedback on the process of handling and resolving customer complaints. Obtain information about the effectiveness and performance of the customer complaint handling process from the customers through various means (e.g., online and by phone)."
// Ours, printed from the slots below, name: "Ask for the feedback on the handling of a customer's complaint"
// Ours, printed from the slots below, definition: "Ask for the feedback on the handling of a customer's complaint, so that what people think of the handling of a customer's complaint changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by complaint satisfaction, which activity 6.5.2.2 computes. What was done with it is stated by the answer cluster decision. It starts when a complaint closes or the review window rolls over. It reads the support case record. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey, survey response and consent records."
export const e6_5_2_1: Element = {
  id: "6.5.2.1", level: 4, parent: E6_5_2,
  pcf_id: 11236,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "the handling of a customer's complaint" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
