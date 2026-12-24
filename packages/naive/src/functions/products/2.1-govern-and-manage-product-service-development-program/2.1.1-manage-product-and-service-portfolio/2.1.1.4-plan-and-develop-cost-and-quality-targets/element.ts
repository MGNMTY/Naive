import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_1 } from "../../../handles.ts";
import { BudgetForTargetsRequest, ConceptSelectionDecision, ProductsAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10073, name: "Plan and develop cost and quality targets"
// APQC PCF 8.0, element 10073, definition: "Setting prerequisites for the cost of development and quality standards for the new solutions' portfolio and/or its individual offerings. Set targets for the budget and quality standards for the revamped portfolio of solution offerings. Prepare a plan for the outlay required for revising and adding new product/services. Identify intended levels of quality for these, bearing in mind the existing standards of solutions offered by the organization and its competitors. Enlist senior management executives, particularly those responsible for finance and budgeting, product/service design, manufacturing/processing, delivery, and quality control."
// Ours, printed from the slots below, name: "Set each goal for what a product may cost and how good it must be"
// Ours, printed from the slots below, definition: "Set each goal for what a product may cost and how good it must be, so that everyone working on what a product may cost and how good it must be can tell what is meant to become true, and whether it has. What is true once it is met is stated by the product record. The figure that shows it is stated by the product record. The date it is meant for is stated by the version scope record. Who answers for it is stated by nothing, because the product card names nobody who answers for its targets. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the concept selection decision is taken. It reads the product, concept selection, budget, money summary and competitor records. It is held to the decision rights record. The products agent performs it. It writes the product record. It raises a budget for targets request."
export const e2_1_1_4: Element = {
  id: "2.1.1.4", level: 4, parent: E2_1_1,
  pcf_id: 10073,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Product, words: "what a product may cost and how good it must be" }, {
    true_when: proposed({ record: Product }, TEMPLATE_DRAFT),
    measure: proposed({ record: Product }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    owner: proposed({ none: "the product card names nobody who answers for its targets" }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Product, type: "stored", place: "inside" },
    { record: BudgetForTargetsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ConceptSelectionDecision, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
