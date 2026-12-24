import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3 } from "../../../service-delivery/handles.ts";
import { BusinessUnitStrategyViewDocument, GoalChanged, ProductPerformanceComputation, RefineUnitRequest, StakeholderProfile, StrategyAgent } from "../../../shared/owed.ts";
import { E1_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Swot } from "../../../../records/types/swot.record.ts";

const ProductLineAdded = owed("product-line-added", "trigger", "an event with no module yet", "a product line is added");

// APQC PCF 8.0, element 10043, name: "Formulate business unit strategies"
// APQC PCF 8.0, element 10043, definition: "Charting a strategic course for business units in order to leverage opportunities, sidestep hurdles, and create synergies among each other. Create strategic road maps for the organization's units--in light of their individual resources and requirements, as well as their relationships with other business units--to achieve organizational goals."
// Ours, printed from the slots below, name: "Draw up the strategy for each product line"
// Ours, printed from the slots below, definition: "Draw up the strategy for each product line, so that the separate choices about each product line pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the business-unit strategy view record. What it chooses not to do is stated by nothing, because no record says what a product line chooses not to do. Why it should work is stated by the product capability record and the stakeholder profile record. Whether it works is seen from product performance, which activity 2.1.1.1 computes. It is settled, and changed, only by the decision rights record. It starts when a goal changes or a product line is added. It reads the goal, product, product capability, stakeholder profile and money summary records. The strategy agent performs it. It raises a request to refine unit. It compiles business-unit strategy view."
export const e1_2_7: Element = {
  id: "1.2.7", level: 3, parent: E1_2,
  pcf_id: 10043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Product, words: "each product line" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: BusinessUnitStrategyViewDocument }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says what a product line chooses not to do" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ProductCapability }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" },
    { record: RefineUnitRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: ProductLineAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve organizational goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
