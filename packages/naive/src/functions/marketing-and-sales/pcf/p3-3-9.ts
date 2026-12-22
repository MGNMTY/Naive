// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_3_4, E3_3_9, E3_5_8 } from "./handles.ts";
import { E13_6_4, E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PublishGateControl } from "../../metamodel/owed-controls.ts";
import { SiteReadingCopyDocument } from "../../metamodel/owed-documents.ts";
import { MarketingContent } from "../../metamodel/owed-records.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { ProductChanged, SitemapPageWordsMissing } from "../../metamodel/owed-triggers.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicAssets } from "../../../records/types/public-assets.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../records/types/publish-terms.record.ts";

// APQC PCF 8.0, element 16629, name: "Manage product marketing material"
// APQC PCF 8.0, element 16629, definition: "Creating descriptions of products that are promotional and informative in content in order to initiate and increase sales. Marketing content consists of text, and optionally, images."
export const e3_3_9: Element = {
  id: "3.3.9", level: 3, parent: E3_3,
  pcf_id: 16629,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("initiate", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E3_3_4,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_6_7,"kind":"input"},{"to":E3_5_8,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_6_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16630, name: "Manage product images"
// APQC PCF 8.0, element 16630, definition: "Producing or overseeing the creation or acquisition of photos, images and graphics for a product description, advertisement or a website. Like the copy [18131], product images are chosen and edited to enhance the product description and to convince consumers to purchase the product."
export const e3_3_9_1: Element = {
  id: "3.3.9.1", level: 4, parent: E3_3_9,
  pcf_id: 16630,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.56), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PublicAssets, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_3_9 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 18130, name: "Manage product copy"
// APQC PCF 8.0, element 18130, definition: "Authoring or overseeing the creation of the textual portion of a product description, advertisement, or web page, including the headline, body, product attributes, and brand or advertiser information. A copy is designed to provide information about the product and to catch and hold the interest of prospective buyers long enough to persuade them to make a purchase. The copy of a website is called its content."
export const e3_3_9_2: Element = {
  id: "3.3.9.2", level: 4, parent: E3_3_9,
  pcf_id: 18130,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide information about the product and to catch and hold the interest of prospective buyers", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
