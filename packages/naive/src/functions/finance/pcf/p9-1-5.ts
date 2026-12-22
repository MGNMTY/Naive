// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_1, E9_1_5 } from "./handles.ts";
import { E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_1_3, E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FinancialPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { CostDriverMeasures, CustomerAccount, FinancialPerformance, Profitability } from "../../metamodel/owed-records.ts";
import { ChangeMixRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { NewProductProposed, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10741, name: "Evaluate and manage financial performance"
// APQC PCF 8.0, element 10741, definition: "Checking and achieving predetermined financial targets and timelines. Assess and manage the profitability, feasibility, and consistency of a business or project. Study the revenues generated."
export const e9_1_5: Element = {
  id: "9.1.5", level: 3, parent: E9_1,
  pcf_id: 10741,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation },
    { record: SpendRegister, type: "stored", place: "inside" },
    { record: ChangeMixRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Profitability, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: NewProductProposed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E12_1_3,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10782, name: "Assess customer and product profitability"
// APQC PCF 8.0, element 10782, definition: "Studying product demand and targeted customer preferences. Study customers' demands or preferences after deducting the cost of delivering the final product."
export const e9_1_5_1: Element = {
  id: "9.1.5.1", level: 4, parent: E9_1_5,
  pcf_id: 10782,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Profitability, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10783, name: "Evaluate new products"
// APQC PCF 8.0, element 10783, definition: "Checking demand about a specific product by a customer segment. Conduct a detailed study--or research a customer behavior or preference for a product--in order to determine its production and profitability in a specific market."
export const e9_1_5_2: Element = {
  id: "9.1.5.2", level: 4, parent: E9_1_5,
  pcf_id: 10783,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("determine its production", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10784, name: "Perform life cycle costing"
// APQC PCF 8.0, element 10784, definition: "Determining the cost of delivering an end product at different stages of production. Study the total life cycle of a product/process to determine how much revenue and production cost will be incurred at every stage in order to make strategic decisions."
export const e9_1_5_3: Element = {
  id: "9.1.5.3", level: 4, parent: E9_1_5,
  pcf_id: 10784,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Profitability, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10785, name: "Optimize customer and product mix"
// APQC PCF 8.0, element 10785, definition: "Creating the best fit between a product and the end user. Maximize the customer base by providing different products in the market."
export const e9_1_5_4: Element = {
  id: "9.1.5.4", level: 4, parent: E9_1_5,
  pcf_id: 10785,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.64), content: proposed("optimize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeMixRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialPerformance, place: "inside" },
    { record: Profitability, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10786, name: "Track performance of new-customer and product strategies"
// APQC PCF 8.0, element 10786, definition: "Observing the behavior of a new set of customers for different products. Prepare strategies to improve sales and profits."
export const e9_1_5_5: Element = {
  id: "9.1.5.5", level: 4, parent: E9_1_5,
  pcf_id: 10786,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.41), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10787, name: "Prepare activity-based performance measures"
// APQC PCF 8.0, element 10787, definition: "Evaluating performance based on different sets of activities created by management to measure performance."
export const e9_1_5_6: Element = {
  id: "9.1.5.6", level: 4, parent: E9_1_5,
  pcf_id: 10787,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CostDriverMeasures, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10788, name: "Manage continuous cost improvement"
// APQC PCF 8.0, element 10788, definition: "Conducting activities to improve cost distribution regularly. Follow or adopt different ways of reducing costs."
export const e9_1_5_7: Element = {
  id: "9.1.5.7", level: 4, parent: E9_1_5,
  pcf_id: 10788,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("improve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve cost distribution regularly", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: hole("not derived yet"),
};
