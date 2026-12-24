import { E6_5_3, E6_5_3_4, E6_5_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsentControl, CustomerServiceAgent, ProductFeedbackRequest, ProductSatisfactionComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11239, name: "Solicit post-sale customer feedback on ad effectiveness"
// APQC PCF 8.0, element 11239, definition: "Assessing the influence of promotions on purchasing behavior. Use techniques such as surveys and product recognition tests, questionnaires or feedback flyers, and toll-free numbers in order to encourage customer interaction after the sale."
// Ours, printed from the slots below, name: "Ask for the feedback on the adverts a customer saw before buying"
// Ours, printed from the slots below, definition: "Ask for the feedback on the adverts a customer saw before buying, so that what people think of the adverts a customer saw before buying changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by product satisfaction, which activity 6.5.3.4 computes. What was done with it is stated by a product feedback request that activity 6.5.3.5 raises. It starts when a sale passes the survey delay or the review window rolls over. It reads the product and relationship records. It is held to the consent record. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_3_2: Element = {
  id: "6.5.3.2", level: 4, parent: E6_5_3,
  pcf_id: 11239,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Campaign, words: "the adverts a customer saw before buying" }, {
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
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentControl, source: E6_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("encourage customer interaction after the sale", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
