// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1, E4_1_1, E4_1_2, E4_1_2_1, E4_1_2_2, E4_1_2_4, E4_1_2_5, E4_1_2_7, E4_1_3, E4_1_4, E4_2_2, E4_4_3_1, E4_4_3_5 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2 } from "../../finance/pcf/handles.ts";
import { E3_2_3, E3_3_1, E3_3_3, E3_3_8, E3_4_3 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_1, E2_3_3 } from "../../products/pcf/handles.ts";
import { E1_2_7, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, ForecastTemplate, InformationTemplate, InventoryTemplate, MetricTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AvailableToPromiseComputation = owed("available-to-promise", "computation", "a computation with no module yet");
const ForecastAccuracyComputation = owed("forecast-accuracy", "computation", "a computation with no module yet");
const InventoryAccuracyComputation = owed("inventory-accuracy", "computation", "a computation with no module yet");
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const ConsensusForecastAndMethodDecision = owed("consensus-forecast-and-method", "decision", "a decision kind with no module yet", "consensus forecast and method");
const AvailableToPromise = owed("available-to-promise", "record-type", "a derived record type with no module yet");
const ForecastAccuracy = owed("forecast-accuracy", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StockPosition = owed("stock-position", "record-type", "a derived record type with no module yet");
const DemandForecastRequest = owed("demand-forecast", "request", "a request kind with no module yet", "demand forecast");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const SalesOrderOutsideForecastBand = owed("sales-order-outside-forecast-band", "trigger", "an event with no module yet", "a sales order lands outside the forecast band");
const SupplyChainPlanningSwitchedOn = owed("supply-chain-planning-switched-on", "trigger", "an event with no module yet", "a person switches on planning and aligning supply chain resources");

// APQC PCF 8.0, element 10222, name: "Manage demand for products"
// APQC PCF 8.0, element 10222, definition: "Forecasting demand for products using secondary research and customer feedback. Refine these forecasts. Inspect the approach used in creating forecasts, and determine its accuracy."
// Ours, printed from the slots below, name: "Manage the forecast of demand for each product"
// Ours, printed from the slots below, definition: "Manage the forecast of demand for each product, so that the business prepares for the demand for each product it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from the sales order record, the opportunity record and the relationship record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast does not say how sure its figures are. How far off it turned out is seen from forecast accuracy, which activity 4.1.2.7 computes. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the product, opportunity, sales order, forecast, stock position, production order and relationship records. It is held to the function switch and decision rights records. The supply chain agent performs it. It records the consensus forecast and method decision. It raises a demand forecast request. It computes available to promise and forecast accuracy."
export const e4_1_2: Element = {
  id: "4.1.2", level: 3, parent: E4_1,
  pcf_id: 10222,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.38), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: Product, words: "demand for each product" }, {
    figure: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ record: SalesOrder }, { record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast does not say how sure its figures are" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DemandForecastRequest, type: "stored", place: "inside" },
    { record: ConsensusForecastAndMethodDecision, type: "stored", place: "inside" },
    { record: AvailableToPromise, type: "computed", place: "inside", by: AvailableToPromiseComputation },
    { record: ForecastAccuracy, type: "computed", place: "inside", by: ForecastAccuracyComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: SalesOrderOutsideForecastBand },
    { kind: "event", ref: SupplyChainPlanningSwitchedOn },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_3_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_4_3,"kind":"input"},{"to":E4_1_3,"kind":"input"},{"to":E4_1_4,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E2_3_3,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10235, name: "Develop baseline demand forecasts"
// APQC PCF 8.0, element 10235, definition: "Identify the bedrock levels of market demand anticipated for the organization's products/services. Estimate future demand for product and services using historical data, analysis of the market environment and any externalities, etc. to create ex ante approximations. This includes operation planning."
// Ours, printed from the slots below, name: "Develop the forecast of demand based on past sales alone"
// Ours, printed from the slots below, definition: "Develop the forecast of demand based on past sales alone, so that the business prepares for the demand based on past sales alone it is likely to see, and learns how far off it was. What is expected is stated by a demand forecast request that activity 4.1.2.1 raises. The period it is for is stated by a demand forecast request that activity 4.1.2.1 raises. It is worked out from the sales order record. What it takes for granted is stated by nothing, because the request that carries this forecast does not say what it takes for granted. The certainty is stated by nothing, because the forecast does not say how sure its figures are. How far off it turned out is seen from forecast accuracy, which activity 4.1.2.7 computes. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the product and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a demand forecast request."
export const e4_1_2_1: Element = {
  id: "4.1.2.1", level: 4, parent: E4_1_2,
  pcf_id: 10235,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: SalesOrder, words: "demand based on past sales alone" }, {
    figure: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_1 }, TEMPLATE_DRAFT),
    basis: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    assumes: proposed({ none: "the request that carries this forecast does not say what it takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast does not say how sure its figures are" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DemandForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create ex ante approximations", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10236, name: "Collaborate demand with customers"
// APQC PCF 8.0, element 10236, definition: "Working closely with the organization's customers to understand their drives and behavior, with the objective of estimating future demand. Reach out to customers through various means to understand their behavior patterns, usage elasticity, and degree of variability--and ultimately determine demand for each offering."
// Ours, printed from the slots below, name: "Gather the information about what customers say they expect to buy"
// Ours, printed from the slots below, definition: "Gather the information about what customers say they expect to buy, so that anyone who may see it can rely on what is on record about what customers say they expect to buy. What it says is stated by a demand forecast request that activity 4.1.2.2 raises. Where it comes from is stated by the relationship record and the opportunity record. What it is used for is stated by the consensus forecast and method decision. That it is right is shown by the sales order record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the relationship, opportunity and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a demand forecast request."
export const e4_1_2_2: Element = {
  id: "4.1.2.2", level: 4, parent: E4_1_2,
  pcf_id: 10236,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "what customers say they expect to buy" }, {
    holds: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Opportunity }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ConsensusForecastAndMethodDecision }, TEMPLATE_DRAFT),
    correct: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DemandForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10237, name: "Develop demand consensus forecast"
// APQC PCF 8.0, element 10237, definition: "Arriving at a consensus over the forecasted levels of demand for products/services. Consensus is achieved by juxtaposing decisions developed in the baseline forecast with those reached at by collaborating with customers. Enlist senior-level decision makers of the sales and marketing functions."
// Ours, printed from the slots below, name: "Make the decision about which demand forecast the whole business plans on"
// Ours, printed from the slots below, definition: "Make the decision about which demand forecast the whole business plans on, so that the choice about which demand forecast the whole business plans on is made once, by the one who may make it, for reasons that can be read later. The question is stated by the consensus forecast and method decision. What could be chosen is stated by a demand forecast request that activity 4.1.2.1 raises and a demand forecast request that activity 4.1.2.2 raises. The options are judged by forecast accuracy, which activity 4.1.2.7 computes. What is known about each option is stated by the sales order record and the opportunity record. Who may decide is stated by the decision rights record. What follows from it is stated by the forecast record. It starts when the demand forecast request is raised. It reads the demand forecast record. It is held to the decision rights record. The founder performs it. It records the consensus forecast and method decision."
export const e4_1_2_3: Element = {
  id: "4.1.2.3", level: 4, parent: E4_1_2,
  pcf_id: 10237,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Forecast, words: "which demand forecast the whole business plans on" }, {
    question: proposed({ decision: ConsensusForecastAndMethodDecision }, TEMPLATE_DRAFT),
    options: proposed([{ request: DemandForecastRequest, raised_by: E4_1_2_1 }, { request: DemandForecastRequest, raised_by: E4_1_2_2 }], TEMPLATE_DRAFT),
    criteria: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { record: Opportunity }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Forecast }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConsensusForecastAndMethodDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: DemandForecastRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10238, name: "Determine available to promise"
// APQC PCF 8.0, element 10238, definition: "Identify the volume of products/services that may be committed for delivery to fulfill sales. Figure out the amount of stock available. Forecast its volumes."
// Ours, printed from the slots below, name: "Work out the inventory of stock not yet promised to a customer"
// Ours, printed from the slots below, definition: "Work out the inventory of stock not yet promised to a customer, so that there is enough stock not yet promised to a customer when it is needed, and no money sits in what is not. What is held, and how much, is stated by available to promise, which activity 4.1.2.4 computes. Its place is stated by stock position, which activity 4.4.3.1 computes. What comes in and goes out is stated by the production order record and the sales order record. When more is ordered is stated by the inventory item record. What it is worth is stated by the bill of materials record. That the count is right is shown by inventory accuracy, which activity 4.4.3.5 computes. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the stock position, production order and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes available to promise."
export const e4_1_2_4: Element = {
  id: "4.1.2.4", level: 4, parent: E4_1_2,
  pcf_id: 10238,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: SalesOrder, words: "stock not yet promised to a customer" }, {
    what: proposed({ computed: AvailableToPromiseComputation, from: E4_1_2_4 }, TEMPLATE_DRAFT),
    where: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ProductionOrder }, { record: SalesOrder }], TEMPLATE_DRAFT),
    reorder: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    checked: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AvailableToPromise, type: "computed", place: "inside", by: AvailableToPromiseComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to promise", DEFINITION_CUE, 0.72, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10239, name: "Monitor activity against demand forecast and revise forecast"
// APQC PCF 8.0, element 10239, definition: "Picking out any activity that deviates from the forecast, and adjusting it. Closely track and study the levels of demand as they emerge. Refine the consensus forecast as needed."
// Ours, printed from the slots below, name: "Monitor the performance of customer orders against the demand forecast"
// Ours, printed from the slots below, definition: "Monitor the performance of customer orders against the demand forecast, so that where customer orders against the demand forecast falls short is seen while there is still time to act. What was expected is stated by the forecast record. What happened is stated by the sales order record. How far apart the two are is forecast accuracy, which activity 4.1.2.7 computes. Why they differ is stated by nothing, because no record says why orders differ from the forecast. What is done about it is stated by a demand forecast request that activity 4.1.2.5 raises. It starts when a sales order lands outside the forecast band. It reads the forecast and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a demand forecast request."
export const e4_1_2_5: Element = {
  id: "4.1.2.5", level: 4, parent: E4_1_2,
  pcf_id: 10239,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: SalesOrder, words: "customer orders against the demand forecast" }, {
    expected: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    happened: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why orders differ from the forecast" }, TEMPLATE_DRAFT),
    answer: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DemandForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: SalesOrderOutsideForecastBand }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10240, name: "Evaluate and revise demand forecasting approach"
// APQC PCF 8.0, element 10240, definition: "Examining the methodology used to estimate future demand. Refine it in light of current market realities and demand."
// Ours, printed from the slots below, name: "Review the decision about the method used to forecast demand"
// Ours, printed from the slots below, definition: "Review the decision about the method used to forecast demand, so that the choice about the method used to forecast demand is made once, by the one who may make it, for reasons that can be read later. The question is stated by the consensus forecast and method decision. What could be chosen is stated by nothing, because no record lists the methods the business could use. The options are judged by forecast accuracy, which activity 4.1.2.7 computes. What is known about each option is stated by forecast accuracy, which activity 4.1.2.7 computes. Who may decide is stated by the decision rights record. What follows from it is stated by a demand forecast request that activity 4.1.2.1 raises. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the forecast accuracy record. It is held to the decision rights record. The founder performs it. It records the consensus forecast and method decision."
export const e4_1_2_6: Element = {
  id: "4.1.2.6", level: 4, parent: E4_1_2,
  pcf_id: 10240,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ConsensusForecastAndMethodDecision, words: "the method used to forecast demand" }, {
    question: proposed({ decision: ConsensusForecastAndMethodDecision }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists the methods the business could use" }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConsensusForecastAndMethodDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ForecastAccuracy, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10241, name: "Measure demand forecast accuracy"
// APQC PCF 8.0, element 10241, definition: "Calculating and inspecting the accuracy of demand forecasts. Use metrics to check the reliability of the forecasts created."
// Ours, printed from the slots below, name: "Measure each metric of accuracy in forecasting demand"
// Ours, printed from the slots below, definition: "Measure each metric of accuracy in forecasting demand, so that how accuracy in forecasting demand is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the forecast record and the sales order record. It is worked out by the metric record. The latest reading is forecast accuracy, which activity 4.1.2.7 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the forecast and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes forecast accuracy."
export const e4_1_2_7: Element = {
  id: "4.1.2.7", level: 4, parent: E4_1_2,
  pcf_id: 10241,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Forecast, words: "accuracy in forecasting demand" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Forecast }, { record: SalesOrder }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ForecastAccuracy, type: "computed", place: "inside", by: ForecastAccuracyComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to check the reliability of the forecasts created", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
