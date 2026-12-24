import { E3_3_9 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicAssets } from "../../../../../records/types/public-assets.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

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
