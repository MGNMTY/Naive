import { E6_5_3, E6_5_3_4, E6_5_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ProductFeedbackRequest, ProductSatisfaction, ProductSatisfactionComputation } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 11241, name: "Provide feedback and insights to appropriate teams (product design/development, marketing, manufacturing)"
// APQC PCF 8.0, element 11241, definition: "Providing feedback from customers on products/services to the product management team. Analyze information collected through Gather and solicit post-sale customer feedback on products/services [11238]. Share with the product management team for consideration while improving existing offerings or developing new products/services."
// Ours, printed from the slots below, name: "Pass on the feedback on what the business sells"
// Ours, printed from the slots below, definition: "Pass on the feedback on what the business sells, so that what people think of what the business sells changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the product record. What they said is stated by the survey response record and the support case record. What it adds up to is stated by product satisfaction, which activity 6.5.3.4 computes. What was done with it is stated by a product feedback request that activity 6.5.3.5 raises. It starts when the product satisfaction record is written, the survey response record is written or the metric reading record is written. It reads the product satisfaction, survey response, support case, product, bug, metric reading and metric records. It is held to the consent and publication policy records. The customer service agent performs it. It writes the request record. It raises a product feedback request."
export const e6_5_3_5: Element = {
  id: "6.5.3.5", level: 4, parent: E6_5_3,
  pcf_id: 11241,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.26), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Product, words: "what the business sells" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Product }, TEMPLATE_DRAFT),
    says: proposed([{ record: SurveyResponse }, { record: SupportCase }], TEMPLATE_DRAFT),
    means: proposed({ computed: ProductSatisfactionComputation, from: E6_5_3_4 }, TEMPLATE_DRAFT),
    answer: proposed({ request: ProductFeedbackRequest, raised_by: E6_5_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductFeedbackRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductSatisfaction, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
