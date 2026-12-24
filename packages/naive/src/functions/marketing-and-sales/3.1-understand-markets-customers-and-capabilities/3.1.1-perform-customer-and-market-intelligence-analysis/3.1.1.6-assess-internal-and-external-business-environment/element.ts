import { E3_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketAnatomy } from "../../../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";

// APQC PCF 8.0, element 10113, name: "Assess internal and external business environment"
// APQC PCF 8.0, element 10113, definition: "Understanding the culture and environment in which you're operating. Analyze how internal decision-making, thought processes, financial circumstances, and more affect the ability to bring new products to market. Survey or analyze the market into which the products would be introduced."
// Ours, printed from the slots below, name: "Assess the business environment in the business's own workings and a new product's market"
// Ours, printed from the slots below, definition: "Assess the business environment in the business's own workings and a new product's market, so that the business sees what in the business's own workings and a new product's market can help or hinder its objectives, early enough to act on it. The conditions now are stated by the market anatomy record and the swot record. Which way each condition moves is stated by the market analysis record. What each could do to the business is stated by the market study record and the swot record. What shows that it is so is stated by the industry anatomy record and the swot record. What the business does about it is stated by the swot record. When it is read again is stated by nothing, because neither the market description nor the list of strengths and weaknesses has a next reading date. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the industry anatomy, market analysis and product records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market anatomy record."
export const e3_1_1_6: Element = {
  id: "3.1.1.6", level: 4, parent: E3_1_1,
  pcf_id: 10113,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: MarketAnatomy, words: "the business's own workings and a new product's market" }, {
    conditions: proposed([{ record: MarketAnatomy }, { record: Swot }], TEMPLATE_DRAFT),
    direction: proposed({ record: MarketAnalysis }, TEMPLATE_DRAFT),
    effect: proposed([{ record: MarketStudy }, { record: Swot }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: IndustryAnatomy }, { record: Swot }], TEMPLATE_DRAFT),
    answer: proposed({ record: Swot }, TEMPLATE_DRAFT),
    review: proposed({ none: "neither the market description nor the list of strengths and weaknesses has a next reading date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketAnatomy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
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
