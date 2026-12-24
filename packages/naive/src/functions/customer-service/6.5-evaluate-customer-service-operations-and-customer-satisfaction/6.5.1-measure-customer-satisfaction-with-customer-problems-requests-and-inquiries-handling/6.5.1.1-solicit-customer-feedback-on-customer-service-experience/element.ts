import { E6_5_1, E6_5_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AnswerClusterDecision, CustomerServiceAgent, HandlingSatisfactionComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11687, name: "Solicit customer feedback on customer service experience"
// APQC PCF 8.0, element 11687, definition: "Creating an avenue for which the customer can provide feedback on their experience with how their inquiry, problem, or request was handled."
// Ours, printed from the slots below, name: "Ask for the feedback on the help a customer just got"
// Ours, printed from the slots below, definition: "Ask for the feedback on the help a customer just got, so that what people think of the help a customer just got changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by handling satisfaction, which activity 6.5.1.2 computes. What was done with it is stated by the answer cluster decision. It starts when a support case closes, the review window rolls over and the weekly contact review is due or a question cluster crosses the line for a frequent question. It reads the support case and relationship records. It is held to the support policy and publication policy records and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_1_1: Element = {
  id: "6.5.1.1", level: 4, parent: E6_5_1,
  pcf_id: 11687,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "the help a customer just got" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
