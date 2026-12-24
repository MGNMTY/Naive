import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessUnitStrategyViewDocument, RefineUnitRequest, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_7, E1_2_7_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 19958, name: "Refine business unit strategies in support of organizational strategy"
// APQC PCF 8.0, element 19958, definition: "Evaluating existing business unit strategy based on the company's strategy and eliminate unwanted/unnecessary resources/elements and re-consider necessary resources to meet the overall company's strategy."
// Ours, printed from the slots below, name: "Ask for each change to a product line's strategy"
// Ours, printed from the slots below, definition: "Ask for each change to a product line's strategy, so that a product line's strategy is altered on purpose, and what depended on the old way still works. What is altered is stated by a request to refine unit that activity 1.2.7.3 raises. Why it is made is stated by the goal record and the business-unit strategy view record. Whom and what it touches is stated by the product record and the product capability record. What could go wrong is stated by nothing, because no record says what a change to a product line could break. How it is undone is stated by nothing, because no record says how a change to a product line is undone. It is approved only by the decision rights record. That it took hold is shown by the business-unit strategy view record. It starts when the business-unit strategy view record is written. It reads the business-unit strategy view and goal records. The strategy agent performs it. It raises a request to refine unit."
export const e1_2_7_3: Element = {
  id: "1.2.7.3", level: 4, parent: E1_2_7,
  pcf_id: 19958,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "a product line's strategy" }, {
    from_to: proposed({ request: RefineUnitRequest, raised_by: E1_2_7_3 }, TEMPLATE_DRAFT),
    reason: proposed([{ record: Goal }, { record: BusinessUnitStrategyViewDocument }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a change to a product line could break" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change to a product line is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: BusinessUnitStrategyViewDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RefineUnitRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessUnitStrategyViewDocument, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet the overall company 's strategy", DEFINITION_CUE, 0.85),
  arrows: derived(readersOfWhatItWrites),
};
