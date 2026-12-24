import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessUnitStrategyViewDocument, RefineUnitRequest, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_7, E1_2_7_3 } from "../../../handles.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";

// APQC PCF 8.0, element 19956, name: "Analyze business unit strategies"
// APQC PCF 8.0, element 19956, definition: "Assessing the performance of a business unit against set organizational goals which are based on pre-defined metrics collected through various business unit operations."
// Ours, printed from the slots below, name: "Carry out the assessment of each product line's strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of each product line's strategy, so that whether each product line's strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the business-unit strategy view record. It is held against the goal record. The evidence is stated by the money summary record. What was found is stated by the business-unit strategy view record. Who judges is stated by the role record. What is done about it is stated by a request to refine unit that activity 1.2.7.3 raises. It starts when a goal changes or a product line is added. It reads the goal, product and money summary records. The strategy agent performs it. It compiles business-unit strategy view."
export const e1_2_7_1: Element = {
  id: "1.2.7.1", level: 4, parent: E1_2_7,
  pcf_id: 19956,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "each product line's strategy" }, {
    of: proposed([{ record: Product }, { record: BusinessUnitStrategyViewDocument }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    found: proposed({ record: BusinessUnitStrategyViewDocument }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ request: RefineUnitRequest, raised_by: E1_2_7_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
