// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_3_2, E3_3_3, E3_3_8, E3_4, E3_4_1, E3_4_1_2, E3_4_1_3, E3_4_1_4, E3_4_3 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_1, E9_1_2 } from "../../finance/pcf/handles.ts";
import { E5_2_1, E5_2_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_7 } from "../../strategy/pcf/handles.ts";
import { E4_1_3 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ForecastTemplate, InformationTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SalesForecastComputation = owed("sales-forecast", "computation", "a computation with no module yet");
const ForecastQualificationRuleControl = owed("forecast-qualification-rule", "control", "a rule the function views name, with no module yet", "forecast qualification rule: only opportunities whose buyer, criteria and pain are known");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const SalesForecast = owed("sales-forecast", "record-type", "a derived record type with no module yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodStarted = owed("period-started", "trigger", "a schedule with no module yet", "a period starts");
const PipelineChangedPastLine = owed("pipeline-changed-past-line", "trigger", "an event with no module yet", "the pipeline changes past a line");

// APQC PCF 8.0, element 10129, name: "Develop sales forecast"
// APQC PCF 8.0, element 10129, definition: "Developing a sales forecast for the organization's portfolio of offerings, bearing in mind the effect of promotional events, and fine-tuning these in the context of the new forecast. Estimate the future demand for the organization's products/services by analyzing historical information and any promotional activity."
// Ours, printed from the slots below, name: "Develop the forecast of sales in the coming period"
// Ours, printed from the slots below, definition: "Develop the forecast of sales in the coming period, so that the business prepares for the sales in the coming period it is likely to see, and learns how far off it was. What is expected is stated by sales forecast, which activity 3.4.1.3 computes. The period it is for is stated by sales forecast, which activity 3.4.1.3 computes. It is worked out from the sales order record, the opportunity record and the campaign record. What it takes for granted is stated by sales forecast, which activity 3.4.1.2 computes and sales forecast, which activity 3.4.1.4 computes. The certainty is stated by the opportunity record. How far off it turned out is seen from the sales order record. It starts when a period starts or the pipeline changes past a line. It reads the opportunity, sales order, campaign, segment and goal records. It is held to the forecast qualification rule: only opportunities whose buyer, criteria and pain are known record. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1: Element = {
  id: "3.4.1", level: 3, parent: E3_4,
  pcf_id: 10129,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: SalesOrder, words: "sales in the coming period" }, {
    figure: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: SalesOrder }, { record: Opportunity }, { record: Campaign }], TEMPLATE_DRAFT),
    assumes: proposed([{ computed: SalesForecastComputation, from: E3_4_1_2 }, { computed: SalesForecastComputation, from: E3_4_1_4 }], TEMPLATE_DRAFT),
    sure: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    error: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ForecastQualificationRuleControl, source: E3 }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodStarted },
    { kind: "event", ref: PipelineChangedPastLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_3_3,"kind":"input"},{"to":E3_4_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E4_1_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E3_3_2,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E5_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10134, name: "Gather current and historic order information"
// APQC PCF 8.0, element 10134, definition: "Gathering all information about sales orders into an index. Create a directory of all sales orders, whether open or those which have been fulfilled. Track what product/service was ordered, the quantity ordered, who ordered it, the delivery date, the shipping method, the unit price and line total, payment terms, and any discount applied."
// Ours, printed from the slots below, name: "Gather the information about past and open orders"
// Ours, printed from the slots below, definition: "Gather the information about past and open orders, so that anyone who may see it can rely on what is on record about past and open orders. What it says is stated by the sales order record. Where it comes from is stated by the sales order record. What it is used for is stated by sales forecast, which activity 3.4.1.3 computes. That it is right is shown by nothing, because nothing checks the gathered orders against what was invoiced yet. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a period starts or the pipeline changes past a line. It reads the sales order record. It is held to the forecast qualification rule: only opportunities whose buyer, criteria and pain are known record. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_1: Element = {
  id: "3.4.1.1", level: 4, parent: E3_4_1,
  pcf_id: 10134,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.57), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: SalesOrder, words: "past and open orders" }, {
    holds: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    source: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks the gathered orders against what was invoiced yet" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10135, name: "Analyze sales trends and patterns"
// APQC PCF 8.0, element 10135, definition: "Analyzing sales order data to identify patterns in order to capitalize on emerging trends in the industry or the economy. Closely examine the directory of sales orders. Discern any patterns from this index, which is representative of the demand for the organization's offerings. Identify trends among the various segments of the organization's customer base to create forecasts. Glean patterns from this analysis, including the triangulation of segments that are showing the most growth in demand or those that represent the highest decline revenue, industry-wide trends such as decline/boost in overall demand, and any unusual trends that lie outside of the organization's expectations."
// Ours, printed from the slots below, name: "Analyze the performance of sales in each group of customers"
// Ours, printed from the slots below, definition: "Analyze the performance of sales in each group of customers, so that where sales in each group of customers falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by the sales order record and the segment record. How far apart the two are is sales forecast, which activity 3.4.1.2 computes. Why they differ is stated by nothing, because no record says why sales in a group rise or fall. What is done about it is stated by sales forecast, which activity 3.4.1.3 computes. It starts when a period starts or the pipeline changes past a line. It reads the sales order and segment records. It is held to the forecast qualification rule: only opportunities whose buyer, criteria and pain are known record. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_2: Element = {
  id: "3.4.1.2", level: 4, parent: E3_4_1,
  pcf_id: 10135,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Segment, words: "sales in each group of customers" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: Segment }], TEMPLATE_DRAFT),
    gap: proposed({ computed: SalesForecastComputation, from: E3_4_1_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why sales in a group rise or fall" }, TEMPLATE_DRAFT),
    answer: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("capitalize on emerging trends in the industry", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10136, name: "Generate sales forecast"
// APQC PCF 8.0, element 10136, definition: "Calculating the future demand for the organization's products/services. Use the trends and patterns identified in the sales data to estimate future demand. Use forecast to prepare for future customer demand and to recalibrate the strategic course of functions and business units."
// Ours, printed from the slots below, name: "Work out the forecast of orders from open opportunities and usual trade"
// Ours, printed from the slots below, definition: "Work out the forecast of orders from open opportunities and usual trade, so that the business prepares for the orders from open opportunities and usual trade it is likely to see, and learns how far off it was. What is expected is stated by sales forecast, which activity 3.4.1.3 computes. The period it is for is stated by sales forecast, which activity 3.4.1.3 computes. It is worked out from the opportunity record and the sales order record. What it takes for granted is stated by sales forecast, which activity 3.4.1.2 computes and sales forecast, which activity 3.4.1.4 computes. The certainty is stated by the opportunity record. How far off it turned out is seen from the sales order record. It starts when a period starts or the pipeline changes past a line. It reads the opportunity, sales order and goal records. It is held to the forecast qualification rule: only opportunities whose buyer, criteria and pain are known record. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_3: Element = {
  id: "3.4.1.3", level: 4, parent: E3_4_1,
  pcf_id: 10136,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Opportunity, words: "orders from open opportunities and usual trade" }, {
    figure: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: SalesOrder }], TEMPLATE_DRAFT),
    assumes: proposed([{ computed: SalesForecastComputation, from: E3_4_1_2 }, { computed: SalesForecastComputation, from: E3_4_1_4 }], TEMPLATE_DRAFT),
    sure: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    error: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ForecastQualificationRuleControl, source: E3_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10137, name: "Analyze historical and planned promotions and events"
// APQC PCF 8.0, element 10137, definition: "Reviewing promotional activities' effect on the sales orders. Analyze all promotional events and campaigns that the organization has already employed or is planning to deploy."
// Ours, printed from the slots below, name: "Make the assessment of what a promotion adds to sales"
// Ours, printed from the slots below, definition: "Make the assessment of what a promotion adds to sales, so that whether what a promotion adds to sales is good enough is known from evidence, and something is done about it. What is looked at is stated by the campaign record. It is held against the sales order record. The evidence is stated by the campaign record and the sales order record. What was found is stated by sales forecast, which activity 3.4.1.4 computes. Who judges is stated by nothing, because code works the effect out and no person is named to judge it. What is done about it is stated by sales forecast, which activity 3.4.1.3 computes. It starts when a period starts or the pipeline changes past a line. It reads the campaign and sales order records. It is held to the forecast qualification rule: only opportunities whose buyer, criteria and pain are known record. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_4: Element = {
  id: "3.4.1.4", level: 4, parent: E3_4_1,
  pcf_id: 10137,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Campaign, words: "what a promotion adds to sales" }, {
    of: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    against: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Campaign }, { record: SalesOrder }], TEMPLATE_DRAFT),
    found: proposed({ computed: SalesForecastComputation, from: E3_4_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the effect out and no person is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
