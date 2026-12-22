// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_3_6 } from "./handles.ts";
import { E13_4_1, E13_4_3, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E8_5_5, E8_6_2, E8_6_4, E8_6_5 } from "../../it/pcf/handles.ts";
import { E2_2_3, E2_3_1 } from "../../products/pcf/handles.ts";
import { E11_3_1, E11_3_3 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_8 } from "../../strategy/pcf/handles.ts";
import { E4_1_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CustomerInsightComputation } from "../../metamodel/owed-computations.ts";
import { ConsentControl } from "../../metamodel/owed-controls.ts";
import { CustomerInsight } from "../../metamodel/owed-records.ts";
import { FixOrFeatureRequest } from "../../metamodel/owed-requests.ts";
import { Founder, MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { FeedbackArrived, PostArrived, SiteDataArrived } from "../../metamodel/owed-triggers.ts";
import { CustomerJourney } from "../../../records/types/customer-journey.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SitePresence } from "../../../records/types/site-presence.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 16613, name: "Analyze and respond to customer insight"
// APQC PCF 8.0, element 16613, definition: "Reviewing and responding to customer feedback. Create tickets to initiate bug fixes or to propose feature updates. Monitor and track progress."
export const e3_3_6: Element = {
  id: "3.3.6", level: 3, parent: E3_3,
  pcf_id: 16613,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E8_5_5,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_3,"kind":"input"},{"to":E8_6_5,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_3_3,"kind":"input"},{"to":E4_1_2,"kind":"input"},{"to":E5_3_3,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E8_6_4,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 16627, name: "Monitor and respond to social media activity"
// APQC PCF 8.0, element 16627, definition: "Following postings on social media to promote offerings, raise brand awareness, interact with customers, increase customer engagement and brand loyalty, respond to queries, gauge sentiment regarding company's products or services, and to derive customer insight."
export const e3_3_6_1: Element = {
  id: "3.3.6.1", level: 4, parent: E3_3_6,
  pcf_id: 16627,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Interaction, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_3_6 },
    { ref: ConsentControl, source: E3_3_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16614, name: "Analyze customer website activity"
// APQC PCF 8.0, element 16614, definition: "Examining user activity on company, vendor or reseller websites to improve traffic on and to the website, improve user experience on the website to simplify purchasing process and encourage repeat purchases, and to increase the site's visibility in search engine results. Various metrics can be used to measure user activity, such as number of users who are new, returning or unique, time spent on page, session duration, bounce rate, click through rate, conversion rate, and others."
export const e3_3_6_2: Element = {
  id: "3.3.6.2", level: 4, parent: E3_3_6,
  pcf_id: 16614,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SitePresence, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: CustomerJourney, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve traffic on and to the website", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16615, name: "Analyze customer purchase patterns"
// APQC PCF 8.0, element 16615, definition: "Conducting analyses to uncover customer purchasing habits. Detect patterns and categorize users based on similar characteristics and behaviors, demographic information, geographic location, search history, etc."
export const e3_3_6_3: Element = {
  id: "3.3.6.3", level: 4, parent: E3_3_6,
  pcf_id: 16615,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to uncover customer purchasing habits", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16616, name: "Develop business rules to provide personalized offers"
// APQC PCF 8.0, element 16616, definition: "Creating formulas for personalized offers, purchasing recommendations and targeted advertisements for customers on the basis of previously detected purchase patterns [16615]."
export const e3_3_6_4: Element = {
  id: "3.3.6.4", level: 4, parent: E3_3_6,
  pcf_id: 16616,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerInsight, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide personalized offers", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16617, name: "Monitor effectiveness of personalized offers and adjust offers accordingly"
// APQC PCF 8.0, element 16617, definition: "Analyzing how well the targeted offers perform to see whether they result in an increased conversion rate. Reanalyze the purchase patterns or modify those business rules that are produce effective recommendations."
export const e3_3_6_5: Element = {
  id: "3.3.6.5", level: 4, parent: E3_3_6,
  pcf_id: 16617,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to see whether they result in an increased conversion rate", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};
