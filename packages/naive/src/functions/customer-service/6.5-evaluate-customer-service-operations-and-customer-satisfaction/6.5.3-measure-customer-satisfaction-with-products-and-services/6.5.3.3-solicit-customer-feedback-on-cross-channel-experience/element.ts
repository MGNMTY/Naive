import { E6_5_3, E6_5_3_4, E6_5_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsentControl, CustomerServiceAgent, ProductFeedbackRequest, ProductSatisfactionComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20117, name: "Solicit customer feedback on cross-channel experience"
// APQC PCF 8.0, element 20117, definition: "Engaging with the customer to understand their cross-channel experience. Find out what channels were effective and what areas need improvement."
// Ours, printed from the slots below, name: "Ask for the feedback on buying and getting help through more than one channel"
// Ours, printed from the slots below, definition: "Ask for the feedback on buying and getting help through more than one channel, so that what people think of buying and getting help through more than one channel changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by product satisfaction, which activity 6.5.3.4 computes. What was done with it is stated by a product feedback request that activity 6.5.3.5 raises. It starts when a sale passes the survey delay or the review window rolls over. It reads the support case and relationship records. It is held to the consent record. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_3_3: Element = {
  id: "6.5.3.3", level: 4, parent: E6_5_3,
  pcf_id: 20117,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Channel, words: "buying and getting help through more than one channel" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ProductSatisfactionComputation, from: E6_5_3_4 }, TEMPLATE_DRAFT),
    answer: proposed({ request: ProductFeedbackRequest, raised_by: E6_5_3_5 }, TEMPLATE_DRAFT),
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
  controls: proposed([{ ref: ConsentControl, source: E6_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand their cross - channel experience", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
