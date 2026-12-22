// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { ProductTemplate } from "../../metamodel/head-nouns.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 10004, name: "Market and Sell Products and Services"
// APQC PCF 8.0, element 10004, definition: "Outlining process groups related to understanding markets, customers, and capabilities; developing marketing strategies; executing marketing plans; developing sales strategies; developing and managing marketing plans; and managing sales partners and alliances."
// Ours, printed from the slots below, name: "Market and sell each product or service in the business's offer"
// Ours, printed from the slots below, definition: "Market and sell each product or service in the business's offer, so that the customers the business's offer is for get what they pay for, and the business earns from it. Which customers it is for is stated by the segment record. What it does for them is stated by the value proposition record. What it is made of is stated by the product record and the service offer record. What it costs them is stated by the price list record. How it reaches them is stated by the channel record. Whether it is being made, sold or withdrawn is stated by the product record and the service offer record. What it earns is seen from the sales order record."
export const e3: Element = {
  id: "3.0", level: 1, parent: BUSINESS,
  pcf_id: 10004,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("market and sell", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProductTemplate, { of: Product, words: "the business's offer" }, {
    for: proposed({ record: Segment }, TEMPLATE_DRAFT),
    benefit: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    price: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    delivered: proposed({ record: Channel }, TEMPLATE_DRAFT),
    stage: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    earns: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
