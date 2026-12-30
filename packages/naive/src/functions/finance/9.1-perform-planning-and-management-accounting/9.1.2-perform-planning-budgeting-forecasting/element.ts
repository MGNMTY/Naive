import { BUSINESS } from "../../../../core/element-id.ts";
import { E9, E9_1, E9_1_2_5 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { BudgetTemplate, ForecastTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BudgetPolicyControl, BudgetVariance, BudgetVarianceComputation, FinanceAgent, GoalChanged, IntakeFinished, PeriodEnded, VenturePhaseControl } from "../../../shared/owed.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { VarianceExplanation } from "../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 10738, name: "Perform planning/budgeting/forecasting"
// APQC PCF 8.0, element 10738, definition: "Allocating funds to meet future and current financial goals. Led by the chief financial officer, have the finance function plan, budget, and forecast in order to determine and describe long and short-term financial goals."
// Ours, printed from the slots below, name: "Set and follow the budget for the goals of the coming periods"
// Ours, printed from the slots below, definition: "Set and follow the budget for the goals of the coming periods, so that what is spent on the goals of the coming periods is decided before it is spent. What the money is for is stated by the goal record and the strategic initiative record. How much is stated by the budget record. The period it covers is stated by the budget record. What has been spent is seen from the journal entry record. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. Its other object is the forecast of money in and money out, so that the business prepares for the money in and money out it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from the journal entry record, the opportunity record and the people record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast holds scenarios and no range or likelihood. How far off it turned out is seen from budget variance, which activity 9.1.2.5 computes. It starts when the intake of a new business is finished, a period ends or a goal changes. It reads the goal, strategic initiative, product, opportunity, validation pricing, people, journal entry, forecast and money summary records. It is held to the budget policy and venture phase records. The finance agent performs it. It writes the budget, forecast, policy and variance explanation records. It computes budget variance."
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
    { record: VarianceExplanation, type: "stored", place: "inside" },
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
