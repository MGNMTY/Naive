// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_5, E6_5_3, E6_5_3_4, E6_5_3_5 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_2_6, E3_3_5, E3_3_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_1, E2_2_3 } from "../../products/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_7, E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { E4_1_2, E4_1_8 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, FeedbackTemplate, IdeaTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProductSatisfactionComputation = owed("product-satisfaction", "computation", "a computation with no module yet");
const ConsentControl = owed("consent", "control", "a rule the function views name, with no module yet", "consent");
const ProductSatisfaction = owed("product-satisfaction", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ProductFeedbackRequest = owed("product-feedback", "request", "a request kind with no module yet", "product feedback");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ReviewWindowRolled = owed("review-window-rolled", "trigger", "a schedule with no module yet", "the review window rolls over");
const SalePassedSurveyDelay = owed("sale-passed-survey-delay", "trigger", "a schedule with no module yet", "a sale passes the survey delay");

// APQC PCF 8.0, element 10403, name: "Measure customer satisfaction with products and services"
// APQC PCF 8.0, element 10403, definition: "Calculating satisfaction levels of customers with products/services. Obtain customer feedback on products/services, as well as the effectiveness of the advertising campaigns. Examine this information to reach meaningful conclusions, which could then be used to enhance the customer service operations."
// Ours, printed from the slots below, name: "Track each metric of satisfaction with the products and services customers bought"
// Ours, printed from the slots below, definition: "Track each metric of satisfaction with the products and services customers bought, so that how satisfaction with the products and services customers bought is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the survey response record and the support case record. It is worked out by the metric record. The latest reading is product satisfaction, which activity 6.5.3.4 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a sale passes the survey delay or the review window rolls over. It reads the survey response, support case, product, bug and relationship records. It is held to the consent and publication policy records. The customer service agent performs it. It writes the survey and survey response records. It raises a product feedback request. It computes product satisfaction."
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
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ConsentControl, source: BUSINESS },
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

// APQC PCF 8.0, element 11238, name: "Gather and solicit post-sale customer feedback on products and services"
// APQC PCF 8.0, element 11238, definition: "Obtaining customer feedback/review on the quality and utility derived from the products/services after the sale is complete. Use techniques such as surveys, feedback boxes, and user activity and usability tests."
// Ours, printed from the slots below, name: "Ask for the feedback on a product or service a customer just bought"
// Ours, printed from the slots below, definition: "Ask for the feedback on a product or service a customer just bought, so that what people think of a product or service a customer just bought changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by product satisfaction, which activity 6.5.3.4 computes. What was done with it is stated by a product feedback request that activity 6.5.3.5 raises. It starts when a sale passes the survey delay or the review window rolls over. It reads the product and relationship records. It is held to the consent record. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_3_1: Element = {
  id: "6.5.3.1", level: 4, parent: E6_5_3,
  pcf_id: 11238,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.52), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Product, words: "a product or service a customer just bought" }, {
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
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 11240, name: "Analyze product and service satisfaction data and identify improvement opportunities"
// APQC PCF 8.0, element 11240, definition: "Assessing the information collected on customer satisfaction levels with products/services in order to determine areas for improvement. Examine the data and information extracted from the customer feedback and reviews to measure the satisfaction levels of the customers. Identify opportunities that could enhance the customer satisfaction levels and the overall customer service strategy."
// Ours, printed from the slots below, name: "Make the assessment of products and services already in customers' hands"
// Ours, printed from the slots below, definition: "Make the assessment of products and services already in customers' hands, so that whether products and services already in customers' hands is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the metric record. The evidence is stated by the survey response record and the support case record. What was found is stated by product satisfaction, which activity 6.5.3.4 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by a product feedback request that activity 6.5.3.5 raises. Its other object is each idea for improving what customers have bought, so that a good idea for improving what customers have bought is not lost, and a weak one is dropped early. The thing itself is stated by a product feedback request that activity 6.5.3.5 raises. Who had it is stated by the survey response record. The need it would meet is stated by product satisfaction, which activity 6.5.3.4 computes. What it could be worth is stated by product satisfaction, which activity 6.5.3.4 computes. The cheapest way to find out is stated by nothing, because no record says how to try an improvement out first. Whether it is taken up, kept or dropped is stated by nothing, because no record here says which improvements the other teams took up. It starts when the survey response record is written. It reads the survey response, support case and product records. It is held to the consent and publication policy records. The customer service agent performs it. It computes product satisfaction."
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
  outputs: proposed([{ record: ProductSatisfaction, type: "computed", place: "inside", by: ProductSatisfactionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to measure the satisfaction levels of the customers", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11241, name: "Provide feedback and insights to appropriate teams (product design/development, marketing, manufacturing)"
// APQC PCF 8.0, element 11241, definition: "Providing feedback from customers on products/services to the product management team. Analyze information collected through Gather and solicit post-sale customer feedback on products/services [11238]. Share with the product management team for consideration while improving existing offerings or developing new products/services."
// Ours, printed from the slots below, name: "Pass on the feedback on what the business sells"
// Ours, printed from the slots below, definition: "Pass on the feedback on what the business sells, so that what people think of what the business sells changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the product record. What they said is stated by the survey response record and the support case record. What it adds up to is stated by product satisfaction, which activity 6.5.3.4 computes. What was done with it is stated by a product feedback request that activity 6.5.3.5 raises. It starts when the product satisfaction record is written or the survey response record is written. It reads the product satisfaction, survey response, support case, product and bug records. It is held to the consent and publication policy records. The customer service agent performs it. It raises a product feedback request."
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
  outputs: proposed([{ record: ProductFeedbackRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductSatisfaction, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
