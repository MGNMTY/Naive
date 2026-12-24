import { E7_1_1, E7_1_1_5, E7_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HrCost, HrCostComputation, HumanCapitalAgent, PlanCostInBudgetRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10420, name: "Determine HR costs"
// APQC PCF 8.0, element 10420, definition: "Ascertaining the costs and expenses of the HR function. Identify and report HR investments using, for example, a cost approach or a present value of future earnings approach."
// Ours, printed from the slots below, name: "Work out the cost of every planned role"
// Ours, printed from the slots below, definition: "Work out the cost of every planned role, so that the business knows what every planned role really takes, and whether it is worth it. The amount is stated by hr cost, which activity 7.1.1.5 computes. What makes it go up or down is stated by the team plan record. What it buys is stated by the team plan record. What it is charged to is stated by the budget record. What is done about it is stated by a request to plan cost in budget that process 7.1.2 raises. It starts when the team plan record is written. It reads the team plan and money summary records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It computes hr cost."
export const e7_1_1_5: Element = {
  id: "7.1.1.5", level: 4, parent: E7_1_1,
  pcf_id: 10420,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: TeamPlan, words: "every planned role" }, {
    amount: proposed({ computed: HrCostComputation, from: E7_1_1_5 }, TEMPLATE_DRAFT),
    cause: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    buys: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ request: PlanCostInBudgetRequest, raised_by: E7_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrCost, type: "computed", place: "inside", by: HrCostComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
