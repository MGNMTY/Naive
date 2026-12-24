import { E3_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 20009, name: "Understand resource requirements for each product/service and delivery channel/method"
// APQC PCF 8.0, element 20009, definition: "Determining the production and distribution costs for each product or service, and each channel or method as factors in determining overall pricing."
// Ours, printed from the slots below, name: "Work out the cost of making and delivering each product"
// Ours, printed from the slots below, definition: "Work out the cost of making and delivering each product, so that the business knows what making and delivering each product really takes, and whether it is worth it. The amount is stated by the bill of materials record, the validation pricing record and the channel record. What makes it go up or down is stated by the bill of materials record and the channel record. What it buys is stated by the product record and the service offer record. What it is charged to is stated by nothing, because no record ties the cost of one product to a line of the budget. What is done about it is stated by the price list record. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the product, service offer and money summary records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_1: Element = {
  id: "3.3.3.1", level: 4, parent: E3_3_3,
  pcf_id: 20009,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "making and delivering each product" }, {
    amount: proposed([{ record: BillOfMaterials }, { record: ValidationPricing }, { record: Channel }], TEMPLATE_DRAFT),
    cause: proposed([{ record: BillOfMaterials }, { record: Channel }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    charged_to: proposed({ none: "no record ties the cost of one product to a line of the budget" }, TEMPLATE_DRAFT),
    answer: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
