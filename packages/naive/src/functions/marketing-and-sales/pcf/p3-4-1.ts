// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_3_2, E3_3_3, E3_3_8, E3_4, E3_4_1, E3_4_3 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_1, E9_1_2 } from "../../finance/pcf/handles.ts";
import { E5_2_1, E5_2_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_7 } from "../../strategy/pcf/handles.ts";
import { E4_1_3 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SalesForecastComputation } from "../../metamodel/owed-computations.ts";
import { ForecastQualificationRuleControl } from "../../metamodel/owed-controls.ts";
import { SalesForecast } from "../../metamodel/owed-records.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { PeriodStarted, PipelineChangedPastLine } from "../../metamodel/owed-triggers.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10129, name: "Develop sales forecast"
// APQC PCF 8.0, element 10129, definition: "Developing a sales forecast for the organization's portfolio of offerings, bearing in mind the effect of promotional events, and fine-tuning these in the context of the new forecast. Estimate the future demand for the organization's products/services by analyzing historical information and any promotional activity."
export const e3_4_1: Element = {
  id: "3.4.1", level: 3, parent: E3_4,
  pcf_id: 10129,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_3_3,"kind":"input"},{"to":E3_4_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E4_1_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E3_3_2,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E5_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10134, name: "Gather current and historic order information"
// APQC PCF 8.0, element 10134, definition: "Gathering all information about sales orders into an index. Create a directory of all sales orders, whether open or those which have been fulfilled. Track what product/service was ordered, the quantity ordered, who ordered it, the delivery date, the shipping method, the unit price and line total, payment terms, and any discount applied."
export const e3_4_1_1: Element = {
  id: "3.4.1.1", level: 4, parent: E3_4_1,
  pcf_id: 10134,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.57), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10135, name: "Analyze sales trends and patterns"
// APQC PCF 8.0, element 10135, definition: "Analyzing sales order data to identify patterns in order to capitalize on emerging trends in the industry or the economy. Closely examine the directory of sales orders. Discern any patterns from this index, which is representative of the demand for the organization's offerings. Identify trends among the various segments of the organization's customer base to create forecasts. Glean patterns from this analysis, including the triangulation of segments that are showing the most growth in demand or those that represent the highest decline revenue, industry-wide trends such as decline/boost in overall demand, and any unusual trends that lie outside of the organization's expectations."
export const e3_4_1_2: Element = {
  id: "3.4.1.2", level: 4, parent: E3_4_1,
  pcf_id: 10135,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("capitalize on emerging trends in the industry", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10136, name: "Generate sales forecast"
// APQC PCF 8.0, element 10136, definition: "Calculating the future demand for the organization's products/services. Use the trends and patterns identified in the sales data to estimate future demand. Use forecast to prepare for future customer demand and to recalibrate the strategic course of functions and business units."
export const e3_4_1_3: Element = {
  id: "3.4.1.3", level: 4, parent: E3_4_1,
  pcf_id: 10136,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("generate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ForecastQualificationRuleControl, source: E3_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10137, name: "Analyze historical and planned promotions and events"
// APQC PCF 8.0, element 10137, definition: "Reviewing promotional activities' effect on the sales orders. Analyze all promotional events and campaigns that the organization has already employed or is planning to deploy."
export const e3_4_1_4: Element = {
  id: "3.4.1.4", level: 4, parent: E3_4_1,
  pcf_id: 10137,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
