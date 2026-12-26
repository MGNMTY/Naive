import { E3_3_3, E3_3_3_11 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CompetitivePricingReview, CompetitivePricingReviewComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 19645, name: "Conduct competitive pricing review (online, offline etc.)"
// APQC PCF 8.0, element 19645, definition: "Analyzing competitor pricing across relevant channels and markets to understand relative price positioning, identify pricing gaps or risks, and inform pricing strategy and adjustments."
// Ours, printed from the slots below, name: "Carry out the assessment of the business's price beside competitors' prices"
// Ours, printed from the slots below, definition: "Carry out the assessment of the business's price beside competitors' prices, so that whether the business's price beside competitors' prices is good enough is known from evidence, and something is done about it. What is looked at is stated by the price list record. It is held against the competitor record. The evidence is stated by the competitor record. What was found is stated by competitive pricing review, which activity 3.3.3.11 computes. Who judges is stated by nothing, because code compares the prices and no record names who judges the result. What is done about it is stated by the price list record. It starts when the price list record is written. It reads the competitor and price list records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It writes the ranking record. It computes competitive pricing review."
export const e3_3_3_11: Element = {
  id: "3.3.3.11", level: 4, parent: E3_3_3,
  pcf_id: 19645,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Competitor, words: "the business's price beside competitors' prices" }, {
    of: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    against: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    found: proposed({ computed: CompetitivePricingReviewComputation, from: E3_3_3_11 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares the prices and no record names who judges the result" }, TEMPLATE_DRAFT),
    next: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CompetitivePricingReview, type: "computed", place: "inside", by: CompetitivePricingReviewComputation },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand relative price positioning", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
