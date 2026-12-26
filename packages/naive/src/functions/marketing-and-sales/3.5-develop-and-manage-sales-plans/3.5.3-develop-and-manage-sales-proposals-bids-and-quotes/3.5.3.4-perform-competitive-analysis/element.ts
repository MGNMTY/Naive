import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetitorTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";

// APQC PCF 8.0, element 11783, name: "Perform competitive analysis"
// APQC PCF 8.0, element 11783, definition: "Comparing the proposals submitted by different bidders in terms of cost, efficiency and value."
// Ours, printed from the slots below, name: "Analyze each competitor of the business's bid for a sale"
// Ours, printed from the slots below, definition: "Analyze each competitor of the business's bid for a sale, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the competitor record and the opportunity record. What it offers them is stated by the competitor record. What it does and does not do beside the product is stated by the competitor record. What it is likely to do next is stated by the competitor record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity, competitor and product records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_3_4: Element = {
  id: "3.5.3.4", level: 4, parent: E3_5_3,
  pcf_id: 11783,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, { of: Quote, words: "the business's bid for a sale" }, {
    customers: proposed([{ record: Competitor }, { record: Opportunity }], TEMPLATE_DRAFT),
    offering: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    comparison: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    next_move: proposed({ record: Competitor }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
