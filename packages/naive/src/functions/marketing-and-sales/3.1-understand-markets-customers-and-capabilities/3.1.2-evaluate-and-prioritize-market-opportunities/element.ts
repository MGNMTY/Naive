import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E3_1, E3_1_2_1 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { GoalChanged, LongTermStrategy, MarketingAndSalesAgent, OpportunityValue, OpportunityValueComputation, SegmentAdded } from "../../../shared/owed.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_3_1, E1_3_3 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MarketAnatomy } from "../../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../../records/types/market-study.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const SegmentSizeChanged = owed("segment-size-changed", "trigger", "an event with no module yet", "a segment's size changes");

// APQC PCF 8.0, element 10107, name: "Evaluate and prioritize market opportunities"
// APQC PCF 8.0, element 10107, definition: "Appraising market opportunities by quantifying and subjecting them to prioritization, as well as validation tests. Closely examine the market opportunities that have been identified by Perform customer and market intelligence analysis [10106]. Triangulate those opportunities to capitalize by finding a fit between identified opportunities and the composite of organizational capabilities and business strategy."
// Ours, printed from the slots below, name: "Evaluate and rank the portfolio of market opportunities"
// Ours, printed from the slots below, definition: "Evaluate and rank the portfolio of market opportunities, so that money and time go to the market opportunities that serve the business best, and stop going to the rest. What is in it is stated by the segment record. Each is judged by opportunity value, which activity 3.1.2.1 computes, the goal record and the product capability record. How much each one gets is stated by nothing, because a segment has a priority and no amount of money or time. How the whole is balanced is stated by the long term strategy record. What leaves it, and why, is stated by the segment record. Who decides is stated by the decision rights record. It starts when a segment is added, a segment's size changes or a goal changes. It reads the segment, market study, market anatomy, goal, long term strategy, constraints, product capability and product market fit records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment, market study and ranking records. It computes opportunity value."
export const e3_1_2: Element = {
  id: "3.1.2", level: 3, parent: E3_1,
  pcf_id: 10107,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("evaluate and rank", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Segment, words: "market opportunities" }, {
    members: proposed({ record: Segment }, TEMPLATE_DRAFT),
    judged_by: proposed([{ computed: OpportunityValueComputation, from: E3_1_2_1 }, { record: Goal }, { record: ProductCapability }], TEMPLATE_DRAFT),
    share: proposed({ none: "a segment has a priority and no amount of money or time" }, TEMPLATE_DRAFT),
    balance: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    dropped: proposed({ record: Segment }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: MarketStudy, type: "stored", place: "inside" },
    { record: OpportunityValue, type: "computed", place: "inside", by: OpportunityValueComputation },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnatomy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentAdded },
    { kind: "event", ref: SegmentSizeChanged },
    { kind: "event", ref: GoalChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to capitalize by finding a fit between identified opportunities and the composite of organizational capabilities and business strategy", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E1_3_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
