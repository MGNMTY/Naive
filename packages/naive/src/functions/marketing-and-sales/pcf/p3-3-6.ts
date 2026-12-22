// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2_2_4, E3_3, E3_3_6, E3_3_6_2, E3_3_6_3, E3_3_6_5 } from "./handles.ts";
import { E13_4_1, E13_4_3, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E8_5_5, E8_6_2, E8_6_4, E8_6_5 } from "../../it/pcf/handles.ts";
import { E2_2_3, E2_3_1 } from "../../products/pcf/handles.ts";
import { E11_3_1, E11_3_3 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_8 } from "../../strategy/pcf/handles.ts";
import { E4_1_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CustomerExperience, FeedbackTemplate, KnowledgeTemplate, PerformanceTemplate, PolicyTemplate } from "../../metamodel/head-nouns.ts";
import { CustomerJourney } from "../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SitePresence } from "../../../records/types/site-presence.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BrandPerformanceComputation = owed("brand-performance", "computation", "a computation with no module yet");
const CustomerInsightComputation = owed("customer-insight", "computation", "a computation with no module yet");
const ConsentControl = owed("consent", "control", "a rule the function views name, with no module yet", "consent");
const CustomerInsight = owed("customer-insight", "record-type", "a derived record type with no module yet");
const FixOrFeatureRequest = owed("fix-or-feature", "request", "a request kind with no module yet", "fix or feature");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FeedbackArrived = owed("feedback-arrived", "trigger", "an event with no module yet", "feedback arrives");
const PostArrived = owed("post-arrived", "trigger", "an event with no module yet", "a post arrives");
const SiteDataArrived = owed("site-data-arrived", "trigger", "an event with no module yet", "a period's site data arrives");

// APQC PCF 8.0, element 16613, name: "Analyze and respond to customer insight"
// APQC PCF 8.0, element 16613, definition: "Reviewing and responding to customer feedback. Create tickets to initiate bug fixes or to propose feature updates. Monitor and track progress."
// Ours, printed from the slots below, name: "Analyze and answer the feedback on the business's products and service"
// Ours, printed from the slots below, definition: "Analyze and answer the feedback on the business's products and service, so that what people think of the business's products and service changes what the business does next. Who gave it is stated by the interaction record, the support case record and the validation feedback record. What it is about is stated by the interaction record, the support case record and the validation feedback record. What they said is stated by the interaction record, the support case record and the validation feedback record. What it adds up to is stated by customer insight, which activity 3.3.6.2 computes, customer insight, which activity 3.3.6.3 computes and customer insight, which activity 3.3.6.5 computes. What was done with it is stated by the interaction record and a request to fix or feature that activity 3.3.6.5 raises. It starts when feedback arrives, a post arrives or a period's site data arrives. It reads the interaction, sales order, customer journey, marketing sitemap, price list, support case, validation feedback and site presence records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the interaction and price list records. It raises a request to fix or feature. It computes customer insight."
export const e3_3_6: Element = {
  id: "3.3.6", level: 3, parent: E3_3,
  pcf_id: 16613,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("analyze and answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Interaction, words: "the business's products and service" }, {
    from: proposed([{ record: Interaction }, { record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    about: proposed([{ record: Interaction }, { record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    says: proposed([{ record: Interaction }, { record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    means: proposed([{ computed: CustomerInsightComputation, from: E3_3_6_2 }, { computed: CustomerInsightComputation, from: E3_3_6_3 }, { computed: CustomerInsightComputation, from: E3_3_6_5 }], TEMPLATE_DRAFT),
    answer: proposed([{ record: Interaction }, { request: FixOrFeatureRequest, raised_by: E3_3_6_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation },
    { record: Interaction, type: "stored", place: "inside" },
    { record: PriceList, type: "stored", place: "inside" },
    { record: FixOrFeatureRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Interaction, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerJourney, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: SitePresence, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FeedbackArrived },
    { kind: "event", ref: PostArrived },
    { kind: "event", ref: SiteDataArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_5_5,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_3,"kind":"input"},{"to":E8_6_5,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_3_3,"kind":"input"},{"to":E4_1_2,"kind":"input"},{"to":E5_3_3,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E8_6_4,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 16627, name: "Monitor and respond to social media activity"
// APQC PCF 8.0, element 16627, definition: "Following postings on social media to promote offerings, raise brand awareness, interact with customers, increase customer engagement and brand loyalty, respond to queries, gauge sentiment regarding company's products or services, and to derive customer insight."
// Ours, printed from the slots below, name: "Watch and answer the feedback on the business on social media"
// Ours, printed from the slots below, definition: "Watch and answer the feedback on the business on social media, so that what people think of the business on social media changes what the business does next. Who gave it is stated by the interaction record. What it is about is stated by the interaction record. What they said is stated by the interaction record. What it adds up to is stated by brand performance, which activity 3.2.2.4 computes. What was done with it is stated by the interaction record. It starts when feedback arrives, a post arrives or a period's site data arrives. It reads the interaction record. It is held to the publication policy and consent records. The founder performs it. It writes the interaction record."
export const e3_3_6_1: Element = {
  id: "3.3.6.1", level: 4, parent: E3_3_6,
  pcf_id: 16627,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("watch and answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Interaction, words: "the business on social media" }, {
    from: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    about: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    says: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    means: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Interaction, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_3_6 },
    { ref: ConsentControl, source: E3_3_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16614, name: "Analyze customer website activity"
// APQC PCF 8.0, element 16614, definition: "Examining user activity on company, vendor or reseller websites to improve traffic on and to the website, improve user experience on the website to simplify purchasing process and encourage repeat purchases, and to increase the site's visibility in search engine results. Various metrics can be used to measure user activity, such as number of users who are new, returning or unique, time spent on page, session duration, bounce rate, click through rate, conversion rate, and others."
// Ours, printed from the slots below, name: "Analyze the customer experience of visitors to the website"
// Ours, printed from the slots below, definition: "Analyze the customer experience of visitors to the website, so that visitors to the website find dealing with the business easy, and come back. The one it belongs to is stated by the customer journey record. What they go through is stated by the customer journey record. How it goes for them is seen from customer insight, which activity 3.3.6.2 computes. Where it fails them is stated by the customer journey record. What the business does behind each stage is stated by the marketing sitemap record and the site presence record. It starts when the interaction record is written. It reads the site presence, marketing sitemap, customer journey and interaction records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It computes customer insight."
export const e3_3_6_2: Element = {
  id: "3.3.6.2", level: 4, parent: E3_3_6,
  pcf_id: 16614,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CustomerExperience, { of: SitePresence, words: "visitors to the website" }, {
    who: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    feels: proposed({ computed: CustomerInsightComputation, from: E3_3_6_2 }, TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    behind: proposed([{ record: MarketingSitemap }, { record: SitePresence }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SitePresence, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: CustomerJourney, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve traffic on and to the website", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16615, name: "Analyze customer purchase patterns"
// APQC PCF 8.0, element 16615, definition: "Conducting analyses to uncover customer purchasing habits. Detect patterns and categorize users based on similar characteristics and behaviors, demographic information, geographic location, search history, etc."
// Ours, printed from the slots below, name: "Gather the knowledge about patterns in what customers buy"
// Ours, printed from the slots below, definition: "Gather the knowledge about patterns in what customers buy, so that what was learned about patterns in what customers buy is used by those who were not there. What was learned is stated by customer insight, which activity 3.3.6.3 computes. That it is so is shown by the sales order record. When it applies is stated by nothing, because no record says for which customers or how long a buying pattern holds. Who knows it is stated by nothing, because code finds the patterns and no record names who knows them. Others find it through customer insight, which activity 3.3.6.3 computes. When it stops being true is stated by nothing, because no record says when a buying pattern is too old to use. It starts when feedback arrives, a post arrives or a period's site data arrives. It reads the sales order record. It is held to the publication policy and consent records. The marketing and sales agent performs it. It computes customer insight."
export const e3_3_6_3: Element = {
  id: "3.3.6.3", level: 4, parent: E3_3_6,
  pcf_id: 16615,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: SalesOrder, words: "patterns in what customers buy" }, {
    learned: proposed({ computed: CustomerInsightComputation, from: E3_3_6_3 }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    applies: proposed({ none: "no record says for which customers or how long a buying pattern holds" }, TEMPLATE_DRAFT),
    holder: proposed({ none: "code finds the patterns and no record names who knows them" }, TEMPLATE_DRAFT),
    reached: proposed({ computed: CustomerInsightComputation, from: E3_3_6_3 }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a buying pattern is too old to use" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to uncover customer purchasing habits", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16616, name: "Develop business rules to provide personalized offers"
// APQC PCF 8.0, element 16616, definition: "Creating formulas for personalized offers, purchasing recommendations and targeted advertisements for customers on the basis of previously detected purchase patterns [16615]."
// Ours, printed from the slots below, name: "Set the policy on offers fitted to one customer"
// Ours, printed from the slots below, definition: "Set the policy on offers fitted to one customer, so that every case of offers fitted to one customer is decided the same way, without asking each time. The rules are stated by the price list record. Whom and what they bind is stated by the price list record. The figures it fixes are stated by the price list record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the quote record and the sales order record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because a price list has an end date and no date for reading its offer rules again. It starts when the customer insight record is written. It reads the customer insight and price list records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_6_4: Element = {
  id: "3.3.6.4", level: 4, parent: E3_3_6,
  pcf_id: 16616,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PriceList, words: "offers fitted to one customer" }, {
    rules: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    binds: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    limits: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: Quote }, { record: SalesOrder }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "a price list has an end date and no date for reading its offer rules again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerInsight, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide personalized offers", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16617, name: "Monitor effectiveness of personalized offers and adjust offers accordingly"
// APQC PCF 8.0, element 16617, definition: "Analyzing how well the targeted offers perform to see whether they result in an increased conversion rate. Reanalyze the purchase patterns or modify those business rules that are produce effective recommendations."
// Ours, printed from the slots below, name: "Watch the performance of each offer fitted to one customer"
// Ours, printed from the slots below, definition: "Watch the performance of each offer fitted to one customer, so that where each offer fitted to one customer falls short is seen while there is still time to act. What was expected is stated by nothing, because no record says how many customers a fitted offer was meant to win. What happened is stated by the sales order record and the interaction record. How far apart the two are is customer insight, which activity 3.3.6.5 computes. Why they differ is stated by the support case record and the validation feedback record. What is done about it is stated by the price list record and a request to fix or feature that activity 3.3.6.5 raises. It starts when the price list record is written or the interaction record is written. It reads the price list, sales order, interaction, support case and validation feedback records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It raises a request to fix or feature. It computes customer insight."
export const e3_3_6_5: Element = {
  id: "3.3.6.5", level: 4, parent: E3_3_6,
  pcf_id: 16617,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: PriceList, words: "each offer fitted to one customer" }, {
    expected: proposed({ none: "no record says how many customers a fitted offer was meant to win" }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: Interaction }], TEMPLATE_DRAFT),
    gap: proposed({ computed: CustomerInsightComputation, from: E3_3_6_5 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    answer: proposed([{ record: PriceList }, { request: FixOrFeatureRequest, raised_by: E3_3_6_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation },
    { record: FixOrFeatureRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to see whether they result in an increased conversion rate", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
