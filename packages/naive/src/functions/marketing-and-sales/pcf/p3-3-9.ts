// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_3_4, E3_3_6_2, E3_3_9, E3_5_8 } from "./handles.ts";
import { E13_6_4, E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssetTemplate, CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicAssets } from "../../../records/types/public-assets.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";
import { PublishTerms } from "../../../records/types/publish-terms.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerInsightComputation = owed("customer-insight", "computation", "a computation with no module yet");
const PublishGateControl = owed("publish-gate", "control", "a rule the function views name, with no module yet", "publish gate");
const SiteReadingCopyDocument = owed("site-reading-copy", "document-kind", "a document kind with no module yet", "site reading copy");
const MarketingContent = owed("marketing-content", "record-type", "the function views name it; its schema is not built");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductChanged = owed("product-changed", "trigger", "an event with no module yet", "a product changes");
const SitemapPageWordsMissing = owed("sitemap-page-words-missing", "trigger", "an event with no module yet", "a sitemap page has an element with no approved words");

// APQC PCF 8.0, element 16629, name: "Manage product marketing material"
// APQC PCF 8.0, element 16629, definition: "Creating descriptions of products that are promotional and informative in content in order to initiate and increase sales. Marketing content consists of text, and optionally, images."
// Ours, printed from the slots below, name: "Manage the communication about the whole product range"
// Ours, printed from the slots below, definition: "Manage the communication about the whole product range, so that the people the whole product range matters to know what they need to know, in time to use it. Whom it is for is stated by the marketing message record. What it says is stated by the marketing message record, the marketing content record and the public assets record. In whose name it is sent is stated by the marketing brand record. Where and when it reaches them is stated by the marketing sitemap record and the publications record. What it changed is seen from customer insight, which activity 3.3.6.2 computes. It goes out only once approved by the publication policy record. It starts when a product changes or a sitemap page has an element with no approved words. It reads the product, marketing sitemap, marketing brand, publish terms and marketing message records. It is held to the publication policy and publish gate records. The marketing and sales agent performs it. It writes the marketing content, marketing message and public assets records. It compiles site reading copy."
export const e3_3_9: Element = {
  id: "3.3.9", level: 3, parent: E3_3,
  pcf_id: 16629,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CommunicationTemplate, { of: MarketingContent, words: "the whole product range" }, {
    audience: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    message: proposed([{ record: MarketingMessage }, { record: MarketingContent }, { record: PublicAssets }], TEMPLATE_DRAFT),
    sender: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
    channel: proposed([{ record: MarketingSitemap }, { record: Publications }], TEMPLATE_DRAFT),
    effect: proposed({ computed: CustomerInsightComputation, from: E3_3_6_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingContent, type: "stored", place: "inside" },
    { record: MarketingMessage, type: "stored", place: "inside" },
    { record: PublicAssets, type: "stored", place: "inside" },
    { record: SiteReadingCopyDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: PublishGateControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductChanged },
    { kind: "event", ref: SitemapPageWordsMissing },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("initiate", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E3_3_4,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_6_7,"kind":"input"},{"to":E3_5_8,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_6_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16630, name: "Manage product images"
// APQC PCF 8.0, element 16630, definition: "Producing or overseeing the creation or acquisition of photos, images and graphics for a product description, advertisement or a website. Like the copy [18131], product images are chosen and edited to enhance the product description and to convince consumers to purchase the product."
// Ours, printed from the slots below, name: "Manage the assets for showing products in pictures"
// Ours, printed from the slots below, definition: "Manage the assets for showing products in pictures, so that the business gets the use of what it owns for showing products in pictures, for longer than it cost to have. What it is, and where, is stated by the public assets record. What it is used for is stated by nothing, because the register says where an image came from and not what it is used for. What it cost, and what it is worth now, is stated by nothing, because the register of images holds no cost and no value. Its fitness is stated by the public assets record. It is kept fit by nothing, because no record says how old or poor images are replaced. Who answers for it is stated by nothing, because the register of images does not name who answers for them. When and how it is let go is stated by nothing, because the register gives each image a license and no date to take it down. It starts when a product changes or a sitemap page has an element with no approved words. It reads the product and marketing brand records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the public assets record."
export const e3_3_9_1: Element = {
  id: "3.3.9.1", level: 4, parent: E3_3_9,
  pcf_id: 16630,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.56), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AssetTemplate, { of: PublicAssets, words: "showing products in pictures" }, {
    what: proposed({ record: PublicAssets }, TEMPLATE_DRAFT),
    use: proposed({ none: "the register says where an image came from and not what it is used for" }, TEMPLATE_DRAFT),
    worth: proposed({ none: "the register of images holds no cost and no value" }, TEMPLATE_DRAFT),
    condition: proposed({ record: PublicAssets }, TEMPLATE_DRAFT),
    upkeep: proposed({ none: "no record says how old or poor images are replaced" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "the register of images does not name who answers for them" }, TEMPLATE_DRAFT),
    end: proposed({ none: "the register gives each image a license and no date to take it down" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PublicAssets, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_3_9 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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
