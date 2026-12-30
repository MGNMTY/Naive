import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_5, E13_4_1, E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E6_5, E6_5_3_4 } from "../../handles.ts";
import { E3_2_6, E3_3_5, E3_3_6 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { MetricTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1, E2_2_3 } from "../../../products/handles.ts";
import { E5_1_2 } from "../../../service-delivery/handles.ts";
import { CustomerServiceAgent, ProductFeedbackRequest, ProductSatisfaction, ProductSatisfactionComputation, ReviewWindowRolled } from "../../../shared/owed.ts";
import { E1_2_7, E1_2_8, E1_3_1 } from "../../../strategy/handles.ts";
import { E4_1_2, E4_1_8 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";

const SalePassedSurveyDelay = owed("sale-passed-survey-delay", "trigger", "a schedule with no module yet", "a sale passes the survey delay");

// APQC PCF 8.0, element 10403, name: "Measure customer satisfaction with products and services"
// APQC PCF 8.0, element 10403, definition: "Calculating satisfaction levels of customers with products/services. Obtain customer feedback on products/services, as well as the effectiveness of the advertising campaigns. Examine this information to reach meaningful conclusions, which could then be used to enhance the customer service operations."
// Ours, printed from the slots below, name: "Track each metric of satisfaction with the products and services customers bought"
// Ours, printed from the slots below, definition: "Track each metric of satisfaction with the products and services customers bought, so that how satisfaction with the products and services customers bought is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the survey response record and the support case record. It is worked out by the metric record. The latest reading is product satisfaction, which activity 6.5.3.4 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a sale passes the survey delay or the review window rolls over. It reads the survey response, support case, product, bug, relationship and metric records. It is held to the consent and publication policy records. The customer service agent performs it. It writes the survey, survey response, metric reading and request records. It raises a product feedback request. It computes product satisfaction."
export const e6_5_3: Element = {
  id: "6.5.3", level: 3, parent: E6_5,
  pcf_id: 10403,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Product, words: "satisfaction with the products and services customers bought" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SurveyResponse }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ProductSatisfactionComputation, from: E6_5_3_4 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: ProductSatisfaction, type: "computed", place: "inside", by: ProductSatisfactionComputation },
    { record: ProductFeedbackRequest, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Metric, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Consent, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: SalePassedSurveyDelay },
    { kind: "schedule", ref: ReviewWindowRolled },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reach meaningful conclusions , which could then be used to enhance the customer service operations", DEFINITION_CUE, 0.98),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E4_1_2,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
