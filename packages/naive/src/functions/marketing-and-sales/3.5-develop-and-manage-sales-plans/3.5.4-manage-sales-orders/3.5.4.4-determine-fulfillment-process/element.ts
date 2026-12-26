import { E3_5_4, E3_5_4_3, E3_5_4_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Availability, AvailabilityComputation, FulfilOrderRequest, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10197, name: "Determine fulfillment process"
// APQC PCF 8.0, element 10197, definition: "Devising a blueprint for order fulfillment. Create a schematic flow encompassing all activities to deliver orders to the customers. Outline a procedure for satisfying these orders by answering questions about what needs to happen in sequence to realize an order."
// Ours, printed from the slots below, name: "Decide the process for getting an accepted order to its customer"
// Ours, printed from the slots below, definition: "Decide the process for getting an accepted order to its customer, so that getting an accepted order to its customer comes out the same way each time, whoever does the work. What starts it is stated by the sales order record. What it takes in is stated by the sales order record, availability, which activity 3.5.4.3 computes and the service offer record. The steps are stated by the service offer record. The rules it is held to are stated by the sales order record. What comes out is stated by a request to fulfil order that activity 3.5.4.4 raises and the service engagement record. Whether it goes right is seen from the service engagement record. Who answers for it is stated by a request to fulfil order that activity 3.5.4.4 raises. It starts when the availability record is written. It reads the sales order, product, service offer, availability, inventory item and process records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order and request records. It raises a request to fulfil order."
export const e3_5_4_4: Element = {
  id: "3.5.4.4", level: 4, parent: E3_5_4,
  pcf_id: 10197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SalesOrder, words: "getting an accepted order to its customer" }, {
    start: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: SalesOrder }, { computed: AvailabilityComputation, from: E3_5_4_3 }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    steps: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    rules: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    result: proposed([{ request: FulfilOrderRequest, raised_by: E3_5_4_4 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    watched: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ request: FulfilOrderRequest, raised_by: E3_5_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: FulfilOrderRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Availability, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver orders to the customers", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
