// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_1, E9_1_2, E9_1_2_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { BudgetTemplate, ForecastTemplate, PerformanceTemplate, PolicyTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BudgetVarianceComputation = owed("budget-variance", "computation", "a computation with no module yet");
const BudgetPolicyControl = owed("budget-policy", "control", "a rule the function views name, with no module yet", "budget policy");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const BudgetVariance = owed("budget-variance", "record-type", "a derived record type with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10738, name: "Perform planning/budgeting/forecasting"
// APQC PCF 8.0, element 10738, definition: "Allocating funds to meet future and current financial goals. Led by the chief financial officer, have the finance function plan, budget, and forecast in order to determine and describe long and short-term financial goals."
// Ours, printed from the slots below, name: "Set and follow the budget for the goals of the coming periods"
// Ours, printed from the slots below, definition: "Set and follow the budget for the goals of the coming periods, so that what is spent on the goals of the coming periods is decided before it is spent. What the money is for is stated by the goal record and the strategic initiative record. How much is stated by the budget record. The period it covers is stated by the budget record. What has been spent is seen from the journal entry record. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. Its other object is the forecast of money in and money out, so that the business prepares for the money in and money out it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from the journal entry record, the opportunity record and the people record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast holds scenarios and no range or likelihood. How far off it turned out is seen from budget variance, which activity 9.1.2.5 computes. It starts when the intake of a new business is finished, a period ends or a goal changes. It reads the goal, strategic initiative, product, opportunity, validation pricing, people, journal entry, forecast and money summary records. It is held to the budget policy and venture phase records. The finance agent performs it. It writes the budget, forecast and policy records. It computes budget variance."
export const e9_1_2: Element = {
  id: "9.1.2", level: 3, parent: E9_1,
  pcf_id: 10738,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.68), content: proposed("set and follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Goal, words: "the goals of the coming periods" }, {
    for: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    amount: proposed({ record: Budget }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ForecastTemplate, { of: MoneySummary, words: "money in and money out" }, {
      figure: proposed({ record: Forecast }, TEMPLATE_DRAFT),
      horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
      basis: proposed([{ record: JournalEntry }, { record: Opportunity }, { record: People }], TEMPLATE_DRAFT),
      assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
      sure: proposed({ none: "the forecast holds scenarios and no range or likelihood" }, TEMPLATE_DRAFT),
      error: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet future", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10771, name: "Develop and maintain budget policies and procedures"
// APQC PCF 8.0, element 10771, definition: "Formulating financial budgetary guidelines and strategies. Develop a framework for rules and regulations regarding budgets. Create a step-by-step process to achieve financial goals."
// Ours, printed from the slots below, name: "Write the policy on making and changing budgets"
// Ours, printed from the slots below, definition: "Write the policy on making and changing budgets, so that every case of making and changing budgets is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from budget variance, which activity 9.1.2.5 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for making and changing budgets, so that making and changing budgets comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the goal record and the forecast record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the budget record. Whether it goes right is seen from budget variance, which activity 9.1.2.5 computes. Who answers for it is stated by the process record. It starts when the intake of a new business is finished, a period ends or a goal changes. It reads the goal record. It is held to the venture phase record. The finance agent performs it. It writes the policy record."
export const e9_1_2_1: Element = {
  id: "9.1.2.1", level: 4, parent: E9_1_2,
  pcf_id: 10771,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Budget, words: "making and changing budgets" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Budget, words: "making and changing budgets" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Goal }, { record: Forecast }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: Budget }, TEMPLATE_DRAFT),
      watched: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Goal, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: VenturePhaseControl, source: E9_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10772, name: "Prepare periodic budgets and plans"
// APQC PCF 8.0, element 10772, definition: "Creating reports on a quarterly or annual basis for fund allocation. Create a financial statement that estimates revenues and expenses over a specific period of time. (Leverage budget methods such as cost-based and zero-based budgeting techniques, in light of the periodic targets outlined during Develop and maintain budget policies and procedures [10771].)"
// Ours, printed from the slots below, name: "Prepare the budget for each kind of spending, month by month"
// Ours, printed from the slots below, definition: "Prepare the budget for each kind of spending, month by month, so that what is spent on each kind of spending, month by month is decided before it is spent. What the money is for is stated by the budget record and the strategic initiative record. How much is stated by the budget record. The period it covers is stated by the budget record. What has been spent is seen from the journal entry record. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when the intake of a new business is finished, a period ends or a goal changes. It reads the goal, strategic initiative, product, opportunity, validation pricing, people, forecast and money summary records. It is held to the budget policy and venture phase records. The finance agent performs it. It writes the budget record."
export const e9_1_2_2: Element = {
  id: "9.1.2.2", level: 4, parent: E9_1_2,
  pcf_id: 10772,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BudgetTemplate, { of: Budget, words: "each kind of spending, month by month" }, {
    for: proposed([{ record: Budget }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    amount: proposed({ record: Budget }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20135, name: "Operationalize and implement plans to achieve budget"
// APQC PCF 8.0, element 20135, definition: "Putting budgeting plans into practical use keeping within designated forecasting parameters."
// Ours, printed from the slots below, name: "Carry out the budget for approved work"
// Ours, printed from the slots below, definition: "Carry out the budget for approved work, so that what is spent on approved work is decided before it is spent. What the money is for is stated by the strategic initiative record. How much is stated by the budget record and the strategic initiative record. The period it covers is stated by the strategic initiative record. What has been spent is seen from budget variance, which activity 9.1.2.5 computes. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when the intake of a new business is finished, a period ends or a goal changes. It reads the budget, strategic initiative and budget variance records. It is held to the budget policy record. The finance agent performs it. It writes the budget record."
export const e9_1_2_3: Element = {
  id: "9.1.2.3", level: 4, parent: E9_1_2,
  pcf_id: 20135,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: StrategicInitiative, words: "approved work" }, {
    for: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    amount: proposed([{ record: Budget }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    period: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    spent: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Budget, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: BudgetVariance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BudgetPolicyControl, source: E9_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve budget", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10773, name: "Prepare periodic financial forecasts"
// APQC PCF 8.0, element 10773, definition: "Creating estimates of the projected income and expenses required over a predetermined time frame. Develop the projections of profit and loss statements, balance sheets, and the cash flow forecast."
// Ours, printed from the slots below, name: "Prepare the forecast of income, costs and cash"
// Ours, printed from the slots below, definition: "Prepare the forecast of income, costs and cash, so that the business prepares for the income, costs and cash it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from the journal entry record, the opportunity record, the people record and the validation pricing record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast holds scenarios and no range or likelihood. How far off it turned out is seen from budget variance, which activity 9.1.2.5 computes. It starts when the budget record is written. It reads the budget, journal entry, money summary, opportunity, product, validation pricing and people records. It is held to the budget policy and venture phase records. The finance agent performs it. It writes the forecast record."
export const e9_1_2_4: Element = {
  id: "9.1.2.4", level: 4, parent: E9_1_2,
  pcf_id: 10773,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: MoneySummary, words: "income, costs and cash" }, {
    figure: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ record: JournalEntry }, { record: Opportunity }, { record: People }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast holds scenarios and no range or likelihood" }, TEMPLATE_DRAFT),
    error: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20136, name: "Perform variance analysis against forecasts and budgets"
// APQC PCF 8.0, element 20136, definition: "Conducting a quantitative analysis between what was forecasted and budgeted and actual financial behavior."
// Ours, printed from the slots below, name: "Measure the performance of earning and spending against the budget and the forecast"
// Ours, printed from the slots below, definition: "Measure the performance of earning and spending against the budget and the forecast, so that where earning and spending against the budget and the forecast falls short is seen while there is still time to act. What was expected is stated by the budget record and the forecast record. What happened is stated by the journal entry record. How far apart the two are is budget variance, which activity 9.1.2.5 computes. Why they differ is stated by nothing, because no record says why a figure differs from the budget. What is done about it is stated by the budget record. It starts when the budget record is written or the forecast record is written. It reads the budget, forecast and journal entry records. It is held to the budget policy and venture phase records. The finance agent performs it. It computes budget variance."
export const e9_1_2_5: Element = {
  id: "9.1.2.5", level: 4, parent: E9_1_2,
  pcf_id: 20136,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.42), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Budget, words: "earning and spending against the budget and the forecast" }, {
    expected: proposed([{ record: Budget }, { record: Forecast }], TEMPLATE_DRAFT),
    happened: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    gap: proposed({ computed: BudgetVarianceComputation, from: E9_1_2_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a figure differs from the budget" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Budget }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BudgetVariance, type: "computed", place: "inside", by: BudgetVarianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
