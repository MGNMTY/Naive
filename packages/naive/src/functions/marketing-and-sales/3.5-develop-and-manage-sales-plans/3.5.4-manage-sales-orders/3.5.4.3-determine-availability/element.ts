import { E3_5_4, E3_5_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Availability, AvailabilityComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10196, name: "Determine availability"
// APQC PCF 8.0, element 10196, definition: "Ascertaining the volume or scale of products/services to provide to customers to fulfill sales orders. Check the finished products stored in warehouses, the production capacity, and (in the case of services) the processing speed, as well as work force availability."
// Ours, printed from the slots below, name: "Work out the resources for filling a customer's order"
// Ours, printed from the slots below, definition: "Work out the resources for filling a customer's order, so that the work of filling a customer's order is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the sales order record. What is there is stated by availability, which activity 3.5.4.3 computes. When it is needed is stated by the sales order record. Where it comes from is stated by the product record and the service offer record. What it costs is stated by nothing, because no record says what the goods or hours for one order cost. What happens when there is not enough is stated by nothing, because no record says what happens when an order cannot be filled in time. It starts when a customer accepts a quote or a customer places an order directly. It reads the sales order, product, service offer, service engagement and inventory item records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order record. It computes availability."
export const e3_5_4_3: Element = {
  id: "3.5.4.3", level: 4, parent: E3_5_4,
  pcf_id: 10196,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: SalesOrder, words: "filling a customer's order" }, {
    what: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    have: proposed({ computed: AvailabilityComputation, from: E3_5_4_3 }, TEMPLATE_DRAFT),
    when: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    from: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the goods or hours for one order cost" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when an order cannot be filled in time" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: Availability, type: "computed", place: "inside", by: AvailabilityComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill sales orders", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
