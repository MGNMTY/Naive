import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_4, E13_6_6, E13_6_7 } from "../../../capabilities/handles.ts";
import { E3_3, E3_3_4, E3_3_6_2, E3_5_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { CustomerInsightComputation, MarketingAndSalesAgent, ProductChanged, PublishGateControl, SiteReadingCopyDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { MarketingContent } from "../../../../records/types/marketing-content.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../../records/types/marketing-sitemap.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicAssets } from "../../../../records/types/public-assets.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../records/types/publications.record.ts";
import { PublishTerms } from "../../../../records/types/publish-terms.record.ts";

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
