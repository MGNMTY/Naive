import { E9_1_2, E9_1_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetPolicyControl, BudgetVariance, BudgetVarianceComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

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
