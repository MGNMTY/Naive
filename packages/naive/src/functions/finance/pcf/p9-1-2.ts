// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_1, E9_1_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BudgetVarianceComputation } from "../../metamodel/owed-computations.ts";
import { BudgetPolicyControl, VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { BudgetVariance } from "../../metamodel/owed-records.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { GoalChanged, IntakeFinished, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10738, name: "Perform planning/budgeting/forecasting"
// APQC PCF 8.0, element 10738, definition: "Allocating funds to meet future and current financial goals. Led by the chief financial officer, have the finance function plan, budget, and forecast in order to determine and describe long and short-term financial goals."
export const e9_1_2: Element = {
  id: "9.1.2", level: 3, parent: E9_1,
  pcf_id: 10738,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.68), content: proposed("forecast", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Budget, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: BudgetVariance, type: "computed", place: "inside", by: BudgetVarianceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: People, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: BudgetPolicyControl, source: E9 },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: GoalChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("meet future", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10771, name: "Develop and maintain budget policies and procedures"
// APQC PCF 8.0, element 10771, definition: "Formulating financial budgetary guidelines and strategies. Develop a framework for rules and regulations regarding budgets. Create a step-by-step process to achieve financial goals."
export const e9_1_2_1: Element = {
  id: "9.1.2.1", level: 4, parent: E9_1_2,
  pcf_id: 10771,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Goal, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: VenturePhaseControl, source: E9_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10772, name: "Prepare periodic budgets and plans"
// APQC PCF 8.0, element 10772, definition: "Creating reports on a quarterly or annual basis for fund allocation. Create a financial statement that estimates revenues and expenses over a specific period of time. (Leverage budget methods such as cost-based and zero-based budgeting techniques, in light of the periodic targets outlined during Develop and maintain budget policies and procedures [10771].)"
export const e9_1_2_2: Element = {
  id: "9.1.2.2", level: 4, parent: E9_1_2,
  pcf_id: 10772,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Budget, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: People, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: BudgetPolicyControl, source: E9_1_2 },
    { ref: VenturePhaseControl, source: E9_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20135, name: "Operationalize and implement plans to achieve budget"
// APQC PCF 8.0, element 20135, definition: "Putting budgeting plans into practical use keeping within designated forecasting parameters."
export const e9_1_2_3: Element = {
  id: "9.1.2.3", level: 4, parent: E9_1_2,
  pcf_id: 20135,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("operationalize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Budget, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: BudgetVariance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BudgetPolicyControl, source: E9_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve budget", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10773, name: "Prepare periodic financial forecasts"
// APQC PCF 8.0, element 10773, definition: "Creating estimates of the projected income and expenses required over a predetermined time frame. Develop the projections of profit and loss statements, balance sheets, and the cash flow forecast."
export const e9_1_2_4: Element = {
  id: "9.1.2.4", level: 4, parent: E9_1_2,
  pcf_id: 10773,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Forecast, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20136, name: "Perform variance analysis against forecasts and budgets"
// APQC PCF 8.0, element 20136, definition: "Conducting a quantitative analysis between what was forecasted and budgeted and actual financial behavior."
export const e9_1_2_5: Element = {
  id: "9.1.2.5", level: 4, parent: E9_1_2,
  pcf_id: 20136,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.42), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BudgetVariance, type: "computed", place: "inside", by: BudgetVarianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
