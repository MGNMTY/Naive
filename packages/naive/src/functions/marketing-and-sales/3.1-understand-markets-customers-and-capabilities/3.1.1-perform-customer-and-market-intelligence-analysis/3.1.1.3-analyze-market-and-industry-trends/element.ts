import { E3_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketAnatomy } from "../../../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";

// APQC PCF 8.0, element 10110, name: "Analyze market and industry trends"
// APQC PCF 8.0, element 10110, definition: "Examining large-scale shifts and trends, with relevance to the organization's products/services. Vet the industrial and larger market landscape to identify broad-based movements that could have a direct or tangential impact on the uptake of the organization's products/services. Examine, among other things, the market capitalization of similar products, the profitability of organizations offering competing products/services, the stock price of key vendors/suppliers in the organizational value-chain, the rate and scale of innovation activity in the organization's product/service category, the price and availability of raw materials, and the shelf-life of similar products/services. Conduct primary and secondary research and consider enlisting professional services."
// Ours, printed from the slots below, name: "Analyze the business environment in market and industry trends"
// Ours, printed from the slots below, definition: "Analyze the business environment in market and industry trends, so that the business sees what in market and industry trends can help or hinder its objectives, early enough to act on it. The conditions now are stated by the market anatomy record and the industry anatomy record. Which way each condition moves is stated by the market analysis record and the market study record. What each could do to the business is stated by the market study record. What shows that it is so is stated by the market study record. What the business does about it is stated by the swot record. When it is read again is stated by nothing, because no record says when a trend is looked at again. It starts when the market study record is written. It reads the industry anatomy, market analysis and market study records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market anatomy record."
export const e3_1_1_3: Element = {
  id: "3.1.1.3", level: 4, parent: E3_1_1,
  pcf_id: 10110,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: MarketAnatomy, words: "market and industry trends" }, {
    conditions: proposed([{ record: MarketAnatomy }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    direction: proposed([{ record: MarketAnalysis }, { record: MarketStudy }], TEMPLATE_DRAFT),
    effect: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    answer: proposed({ record: Swot }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when a trend is looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketAnatomy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: MarketStudy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify broad - based movements that could have a direct or tangential impact on the uptake of the organization 's products / services", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
