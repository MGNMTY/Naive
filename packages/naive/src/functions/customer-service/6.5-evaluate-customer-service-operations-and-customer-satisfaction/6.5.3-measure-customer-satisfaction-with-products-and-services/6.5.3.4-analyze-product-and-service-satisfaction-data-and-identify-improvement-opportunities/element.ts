import { E6_5_3, E6_5_3_4, E6_5_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate, IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ProductFeedbackRequest, ProductSatisfaction, ProductSatisfactionComputation } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 11240, name: "Analyze product and service satisfaction data and identify improvement opportunities"
// APQC PCF 8.0, element 11240, definition: "Assessing the information collected on customer satisfaction levels with products/services in order to determine areas for improvement. Examine the data and information extracted from the customer feedback and reviews to measure the satisfaction levels of the customers. Identify opportunities that could enhance the customer satisfaction levels and the overall customer service strategy."
// Ours, printed from the slots below, name: "Make the assessment of products and services already in customers' hands"
// Ours, printed from the slots below, definition: "Make the assessment of products and services already in customers' hands, so that whether products and services already in customers' hands is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the metric record. The evidence is stated by the survey response record and the support case record. What was found is stated by product satisfaction, which activity 6.5.3.4 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by a product feedback request that activity 6.5.3.5 raises. Its other object is each idea for improving what customers have bought, so that a good idea for improving what customers have bought is not lost, and a weak one is dropped early. The thing itself is stated by a product feedback request that activity 6.5.3.5 raises. Who had it is stated by the survey response record. The need it would meet is stated by product satisfaction, which activity 6.5.3.4 computes. What it could be worth is stated by product satisfaction, which activity 6.5.3.4 computes. The cheapest way to find out is stated by nothing, because no record says how to try an improvement out first. Whether it is taken up, kept or dropped is stated by nothing, because no record here says which improvements the other teams took up. It starts when the survey response record is written. It reads the survey response, support case, product and metric records. It is held to the consent and publication policy records. The customer service agent performs it. It writes the metric reading record. It computes product satisfaction."
export const e6_5_3_4: Element = {
  id: "6.5.3.4", level: 4, parent: E6_5_3,
  pcf_id: 11240,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "products and services already in customers' hands" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed({ record: Metric }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SurveyResponse }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: ProductSatisfactionComputation, from: E6_5_3_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ request: ProductFeedbackRequest, raised_by: E6_5_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IdeaTemplate, { of: Product, words: "improving what customers have bought" }, {
      what: proposed({ request: ProductFeedbackRequest, raised_by: E6_5_3_5 }, TEMPLATE_DRAFT),
      from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
      need: proposed({ computed: ProductSatisfactionComputation, from: E6_5_3_4 }, TEMPLATE_DRAFT),
      worth: proposed({ computed: ProductSatisfactionComputation, from: E6_5_3_4 }, TEMPLATE_DRAFT),
      test: proposed({ none: "no record says how to try an improvement out first" }, TEMPLATE_DRAFT),
      fate: proposed({ none: "no record here says which improvements the other teams took up" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductSatisfaction, type: "computed", place: "inside", by: ProductSatisfactionComputation },
    { record: MetricReading, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to measure the satisfaction levels of the customers", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
