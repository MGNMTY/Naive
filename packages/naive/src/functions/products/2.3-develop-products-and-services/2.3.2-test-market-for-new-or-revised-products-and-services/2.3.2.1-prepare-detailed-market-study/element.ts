import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MarketTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_2 } from "../../../handles.ts";
import { ContinueChangeOrStopDecision, ProductsAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 10093, name: "Prepare detailed market study"
// APQC PCF 8.0, element 10093, definition: "Composing a detailed study of the market ecosystem in light of new products/services. Conduct a detailed analysis of the targeted market(s) in order to Introduce new products/services [10077]. Examine the competition, market size and growth rate, market trends, customer segments and their characteristics, market influencers, distribution channels, and profitability. Enlist in-house marketing and/or solutioning teams, or outsource to specialized professional services agencies."
// Ours, printed from the slots below, name: "Study the market of a new product"
// Ours, printed from the slots below, definition: "Study the market of a new product, so that the business can choose whom a new product serves, and tell whether there are enough of them to live on. Who is in it is stated by the stakeholder profile record and the market analysis record. How many they are, and what they spend, is stated by the market analysis record. Which way it moves is stated by the market analysis record and the market study record. What its customers choose between today is stated by the competitor record. What shows that it is so is stated by the market study record. It starts when a capability has a working prototype. It reads the product capability, market analysis, market study, competitor, validation pricing, stakeholder profile, validation problem and opportunity records. It is held to the pre-registration rule and decision rights records. The products agent performs it. It records the continue, change or stop decision."
export const e2_3_2_1: Element = {
  id: "2.3.2.1", level: 4, parent: E2_3_2,
  pcf_id: 10093,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("study", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MarketTemplate, { of: ProductCapability, words: "a new product" }, {
    customers: proposed([{ record: StakeholderProfile }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    size: proposed({ record: MarketAnalysis }, TEMPLATE_DRAFT),
    movement: proposed([{ record: MarketAnalysis }, { record: MarketStudy }], TEMPLATE_DRAFT),
    choices: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContinueChangeOrStopDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Opportunity, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
