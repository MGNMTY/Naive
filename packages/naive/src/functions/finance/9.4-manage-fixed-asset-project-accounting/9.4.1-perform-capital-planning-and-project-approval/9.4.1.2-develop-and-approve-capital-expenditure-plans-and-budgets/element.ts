import { E9_4_1, E9_4_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalInvestmentPolicyControl, CapitalProjectSpendComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 10845, name: "Develop and approve capital expenditure plans and budgets"
// APQC PCF 8.0, element 10845, definition: "Creating budgets and soliciting approvals for capital projects. Prepare budgets for projects that require heavy investments. Secure approvals from management."
// Ours, printed from the slots below, name: "Prepare the budget for large projects and asset purchases"
// Ours, printed from the slots below, definition: "Prepare the budget for large projects and asset purchases, so that what is spent on large projects and asset purchases is decided before it is spent. What the money is for is stated by the project record and the strategic initiative record. How much is stated by the budget record. The period it covers is stated by the budget record. What has been spent is seen from capital project spend, which activity 9.4.2.3 computes. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when a project is proposed or an asset purchase is proposed. It reads the decision record, budget, forecast, goal, strategic initiative and project records. It is held to the capital investment policy and decision rights records. The finance agent performs it. It writes the budget record."
export const e9_4_1_2: Element = {
  id: "9.4.1.2", level: 4, parent: E9_4_1,
  pcf_id: 10845,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: Project, words: "large projects and asset purchases" }, {
    for: proposed([{ record: Project }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    amount: proposed({ record: Budget }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Budget, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CapitalInvestmentPolicyControl, source: E9_4_1 },
    { ref: DecisionRights, source: E9_4_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
