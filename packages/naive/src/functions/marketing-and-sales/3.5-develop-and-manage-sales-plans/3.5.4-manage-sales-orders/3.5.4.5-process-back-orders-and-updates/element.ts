import { E3_5_4, E3_5_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Availability, AvailabilityComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 10199, name: "Process back orders and updates"
// APQC PCF 8.0, element 10199, definition: "Processing any unfulfilled orders and updating the status of any orders that have been accepted and are being attended to. Deliver on any purchase orders that remain unserviced due to temporary unavailability of the product/service. Manage any updates to the sales orders. Revise their status in the order system."
// Ours, printed from the slots below, name: "Deal with each order for products or services that were not available at first"
// Ours, printed from the slots below, definition: "Deal with each order for products or services that were not available at first, so that what was ordered of products or services that were not available at first arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the sales order record and availability, which activity 3.5.4.3 computes. Its progress is stated by the sales order record. What happens when it is late, wrong or sent back is stated by the customer contract record and the return authorisation record. It starts when the availability record is written. It reads the sales order, availability and service engagement records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order record."
export const e3_5_4_5: Element = {
  id: "3.5.4.5", level: 4, parent: E3_5_4,
  pcf_id: 10199,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("deal with", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "products or services that were not available at first" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed([{ record: SalesOrder }, { computed: AvailabilityComputation, from: E3_5_4_3 }], TEMPLATE_DRAFT),
    state: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: Contract }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Availability, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
