import { E3_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10112, name: "Evaluate existing products/services"
// APQC PCF 8.0, element 10112, definition: "Examining the brands owned and products offered in the market. Determine the relative position of the existing products/brands in the marketplace."
// Ours, printed from the slots below, name: "Carry out the assessment of each product already on sale"
// Ours, printed from the slots below, definition: "Carry out the assessment of each product already on sale, so that whether each product already on sale is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the competitor record. The evidence is stated by the sales order record and the market study record. What was found is stated by the market study record. Who judges is stated by nothing, because no record names who judges a product already on sale. What is done about it is stated by the marketing plan record. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the product, competitor and sales order records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market study and ranking records."
export const e3_1_1_5: Element = {
  id: "3.1.1.5", level: 4, parent: E3_1_1,
  pcf_id: 10112,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "each product already on sale" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { record: MarketStudy }], TEMPLATE_DRAFT),
    found: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges a product already on sale" }, TEMPLATE_DRAFT),
    next: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketStudy, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
