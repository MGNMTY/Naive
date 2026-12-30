import { E3_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetitorTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AddCompetitorRequest, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 10111, name: "Analyze competing organizations, competitive/substitute products/services"
// APQC PCF 8.0, element 10111, definition: "Examining the strengths and weaknesses of competing organizations. Assess competing organizations for offerings, product strategy, marketing and delivery channels, etc. Analyze the usability experience, durability, USP, and other key attributes of competing and substitute products. Gather competitive intelligence and consider enlisting professional services."
// Ours, printed from the slots below, name: "Analyze each competitor of the business's products"
// Ours, printed from the slots below, definition: "Analyze each competitor of the business's products, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the competitor record. What it offers them is stated by the competitor record. What it does and does not do beside the product is stated by the competitor record and the market study record. What it is likely to do next is stated by the competitor record. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the competitor, market analysis and product records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market study and ranking records. It raises a request to add competitor."
export const e3_1_1_4: Element = {
  id: "3.1.1.4", level: 4, parent: E3_1_1,
  pcf_id: 10111,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, { of: Product, words: "the business's products" }, {
    customers: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    offering: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    comparison: proposed([{ record: Competitor }, { record: MarketStudy }], TEMPLATE_DRAFT),
    next_move: proposed({ record: Competitor }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketStudy, type: "stored", place: "inside" },
    { record: AddCompetitorRequest, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
