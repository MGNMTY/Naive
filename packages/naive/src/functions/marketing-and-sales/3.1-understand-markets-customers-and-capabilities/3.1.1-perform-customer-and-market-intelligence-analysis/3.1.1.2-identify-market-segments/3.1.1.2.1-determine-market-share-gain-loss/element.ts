import { E3_1_1_2, E3_1_1_2_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { MarketShare, MarketShareComputation, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { MarketAnalysis } from "../../../../../../records/types/market-analysis.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10115, name: "Determine market share gain/loss"
// APQC PCF 8.0, element 10115, definition: "Determining the increase or decrease of the company's sales volume in the targeted markets. Conduct an analysis to determine the factors and underlying causes that affect the changes in the demand for products or services offered. Consider changes in offerings or in the business strategy to regain or increase the market share."
// Ours, printed from the slots below, name: "Work out each metric of market share"
// Ours, printed from the slots below, definition: "Work out each metric of market share, so that how market share is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by nothing, because no record states the question the market share figure answers. What is measured is stated by the sales order record and the market analysis record. It is worked out by market share, which task 3.1.1.2.1 computes. The latest reading is market share, which task 3.1.1.2.1 computes. Later readings are compared with nothing, because no record keeps the market share of an earlier period. The target, and the bands around it, are stated by nothing, because no goal or plan sets a target for market share yet. Who answers for it is stated by the segment record. It starts when the market study record is written. It reads the sales order and market analysis records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It computes market share."
export const e3_1_1_2_1: Element = {
  id: "3.1.1.2.1", level: 5, parent: E3_1_1_2,
  pcf_id: 10115,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: E3_1_1_2_1, words: "market share" }, {
    question: proposed({ none: "no record states the question the market share figure answers" }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SalesOrder }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: MarketShareComputation, from: E3_1_1_2_1 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: MarketShareComputation, from: E3_1_1_2_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record keeps the market share of an earlier period" }, TEMPLATE_DRAFT),
    target: proposed({ none: "no goal or plan sets a target for market share yet" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketShare, type: "computed", place: "inside", by: MarketShareComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to regain or increase the market share", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
