// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_2_3, E3_2_6, E3_2_7, E3_3, E3_3_5, E3_3_8 } from "./handles.ts";
import { E13_7_3, E13_8_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E6_1_5 } from "../../customer-service/pcf/handles.ts";
import { E2_1_1 } from "../../products/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_3, E1_2_7, E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CustomerMeasuresComputation } from "../../metamodel/owed-computations.ts";
import { CustomerManagementMeasuresDecision } from "../../metamodel/owed-decisions.ts";
import { CustomerAccount, CustomerMeasures, ProductMarketFit, Relationship } from "../../metamodel/owed-records.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { CustomerRelationshipStateChanged, OrderStateChanged, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10153, name: "Track customer management measures"
// APQC PCF 8.0, element 10153, definition: "Collating all customer-centered metrics. The objective is to create a big-picture view of the customers' mindset and their behavior pertaining to the organization's offerings."
export const e3_3_5: Element = {
  id: "3.3.5", level: 3, parent: E3_3,
  pcf_id: 10153,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation },
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3 }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: OrderStateChanged },
    { kind: "event", ref: CustomerRelationshipStateChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to create a big - picture view of the customers ' mindset and their behavior pertaining to the organization 's offerings", DEFINITION_CUE, 0.99),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_2_7,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E6_1_5,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10173, name: "Determine customer lifetime value"
// APQC PCF 8.0, element 10173, definition: "Estimating customer loyalty and the average contribution made by them to revenues, over their lifespan. Use metrics to quantify the commitment of customers to the offerings of the organization, such as measures of tendency to switch brands/providers, number/proportion of return customers, and the number of customers using multiple substitutable offerings."
export const e3_3_5_1: Element = {
  id: "3.3.5.1", level: 4, parent: E3_3_5,
  pcf_id: 10173,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10174, name: "Analyze customer revenue trend"
// APQC PCF 8.0, element 10174, definition: "Analyzing the revenue stream generated by the sale of the organization's products/services in order to identify trends therein. Examine data relating to the inflow of revenue from individual/groups of customers in order to identify patterns in the generation and sustenance of receivables. Conduct statistical analysis over the stream of revenue collected and the point of origin associated with each unit of sale through metrics such as the accounting rate of return, the GAAP revenue over a given period, and customer lifetime revenue."
export const e3_3_5_2: Element = {
  id: "3.3.5.2", level: 4, parent: E3_3_5,
  pcf_id: 10174,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("identify trends therein", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10175, name: "Analyze customer attrition and retention rates"
// APQC PCF 8.0, element 10175, definition: "Calculating measures that capture the proportion of customers the organization is able to retain to those it is losing. Compute metrics such as the tendency to switch brands/providers and the proportion of return customers to comprehend the trends within the customer attrition and retention rates."
export const e3_3_5_3: Element = {
  id: "3.3.5.3", level: 4, parent: E3_3_5,
  pcf_id: 10175,
  verb: { generic: hole("not derived yet"), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10176, name: "Analyze customer metrics"
// APQC PCF 8.0, element 10176, definition: "Studying all measures of the customer's behavior and conduct toward the organization's offerings in order to glean insight and identify patterns into their decision making. Closely examine all categories of data sets over a customer base. Analyze data points related to customer loyalty, retention, value, conversion, level of satisfaction, attrition, etc. Flesh out measures for an all- encompassing analysis that provides a macro-level picture of the customer's behavior and mindset related to the organization's products/services."
export const e3_3_5_4: Element = {
  id: "3.3.5.4", level: 4, parent: E3_3_5,
  pcf_id: 10176,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.38), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("glean insight", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10177, name: "Revise customer strategies, objectives, and plans based on metrics"
// APQC PCF 8.0, element 10177, definition: "Reviewing and reappraising the strategies, objectives, and plans for all customer- centered processes. Revisit all customer-focused processes and activities--which relate to their acquisition, conversion, and retention--with the objective of revising them in light of customer analysis. Revise accordingly."
export const e3_3_5_5: Element = {
  id: "3.3.5.5", level: 4, parent: E3_3_5,
  pcf_id: 10177,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("revise", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerMeasures, place: "inside" },
    { record: MarketingPlan, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
