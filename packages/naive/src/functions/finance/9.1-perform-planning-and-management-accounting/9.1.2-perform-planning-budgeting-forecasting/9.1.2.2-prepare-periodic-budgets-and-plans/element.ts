import { E9_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetPolicyControl, FinanceAgent, VenturePhaseControl } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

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
