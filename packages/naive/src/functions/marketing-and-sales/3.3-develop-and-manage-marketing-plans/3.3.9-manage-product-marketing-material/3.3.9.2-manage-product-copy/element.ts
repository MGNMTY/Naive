import { E3_3_6_2, E3_3_9 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerInsightComputation, MarketingAndSalesAgent, PublishGateControl, SiteReadingCopyDocument } from "../../../../shared/owed.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingContent } from "../../../../../records/types/marketing-content.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../../../records/types/marketing-sitemap.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";
import { PublishTerms } from "../../../../../records/types/publish-terms.record.ts";

// APQC PCF 8.0, element 18130, name: "Manage product copy"
// APQC PCF 8.0, element 18130, definition: "Authoring or overseeing the creation of the textual portion of a product description, advertisement, or web page, including the headline, body, product attributes, and brand or advertiser information. A copy is designed to provide information about the product and to catch and hold the interest of prospective buyers long enough to persuade them to make a purchase. The copy of a website is called its content."
// Ours, printed from the slots below, name: "Write and keep the communication about each single product"
// Ours, printed from the slots below, definition: "Write and keep the communication about each single product, so that the people each single product matters to know what they need to know, in time to use it. Whom it is for is stated by the marketing message record. What it says is stated by the marketing content record, the marketing message record and the site reading copy record. In whose name it is sent is stated by the marketing brand record. Where and when it reaches them is stated by the marketing sitemap record and the publications record. What it changed is seen from customer insight, which activity 3.3.6.2 computes. It goes out only once approved by the publication policy record. It starts when a product changes or a sitemap page has an element with no approved words. It reads the product, marketing sitemap, marketing brand, publish terms and marketing message records. It is held to the publication policy and publish gate records. The marketing and sales agent performs it. It writes the marketing message and marketing content records. It compiles site reading copy."
export const e3_3_9_2: Element = {
  id: "3.3.9.2", level: 4, parent: E3_3_9,
  pcf_id: 18130,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("write and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: MarketingContent, words: "each single product" }, {
    audience: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    message: proposed([{ record: MarketingContent }, { record: MarketingMessage }, { record: SiteReadingCopyDocument }], TEMPLATE_DRAFT),
    sender: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
    channel: proposed([{ record: MarketingSitemap }, { record: Publications }], TEMPLATE_DRAFT),
    effect: proposed({ computed: CustomerInsightComputation, from: E3_3_6_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingMessage, type: "stored", place: "inside" },
    { record: MarketingContent, type: "stored", place: "inside" },
    { record: SiteReadingCopyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_3_9 },
    { ref: PublishGateControl, source: E3_3_9 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide information about the product and to catch and hold the interest of prospective buyers", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
