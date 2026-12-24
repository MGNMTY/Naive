import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SpendProfileComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_1_5, E4_2_2 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 16638, name: "Assign revenue and margin targets to each category"
// APQC PCF 8.0, element 16638, definition: "Establishing revenue, cost, and margin targets for sourcing categories to guide category strategy, sourcing decisions, and performance evaluation."
// Ours, printed from the slots below, name: "Set each goal for the cost and margin of each group of similar purchases"
// Ours, printed from the slots below, definition: "Set each goal for the cost and margin of each group of similar purchases, so that everyone working on the cost and margin of each group of similar purchases can tell what is meant to become true, and whether it has. What is true once it is met is stated by the procurement plan record. The figure that shows it is stated by spend profile, which activity 4.2.1.5 computes. The date it is meant for is stated by the procurement plan record. Who answers for it is stated by the procurement plan record. The larger goal it serves is stated by the budget record. It is set, and changed, only by the decision rights record. It starts when a category's spend crosses the line set in the procurement plan or a category's review falls due. It reads the procurement plan and budget records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_2_3: Element = {
  id: "4.2.2.3", level: 4, parent: E4_2_2,
  pcf_id: 16638,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: ProcurementPlan, words: "the cost and margin of each group of similar purchases" }, {
    true_when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    measure: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    serves: proposed({ record: Budget }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to guide category strategy ,", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
