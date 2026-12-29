import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ProductionPerformanceComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_1, E4_3_2_6 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 10229, name: "Define manufacturing goals"
// APQC PCF 8.0, element 10229, definition: "Creating quantifiable strategic objectives for each manufacturing segment in conjunction with sales projections."
// Ours, printed from the slots below, name: "Define each goal for making products"
// Ours, printed from the slots below, definition: "Define each goal for making products, so that everyone working on making products can tell what is meant to become true, and whether it has. What is true once it is met is stated by the production strategy record. The figure that shows it is stated by production performance, which activity 4.3.2.6 computes. The date it is meant for is stated by the goal record. Who answers for it is stated by nothing, because no record names who answers for a goal for making products. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the goal and product records. It is held to the function switch, decision rights and Supply chain's own approved policies records. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_1: Element = {
  id: "4.1.1.1", level: 4, parent: E4_1_1,
  pcf_id: 10229,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: ProductionStrategy, words: "making products" }, {
    true_when: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    measure: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for a goal for making products" }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: ProductionStrategy, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
