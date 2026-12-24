import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_1 } from "../../../../handles.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21621, name: "Generate last mile delivery order"
// APQC PCF 8.0, element 21621, definition: "Designing a short-term agreement between the service provider and customer. One-time services are ordered by the service recipient and resource-related billing is performed upon completion. Use the service order to document service and customer service work."
// Ours, printed from the slots below, name: "Write each order for one delivery to a customer's door"
// Ours, printed from the slots below, definition: "Write each order for one delivery to a customer's door, so that what was ordered of one delivery to a customer's door arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record and the shipment record. What is ordered, and how much, is stated by the shipment record. What it costs is stated by the shipment record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the support case record. It starts when an outbound shipment needs last mile delivery. It reads the shipment and sales order records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1_3: Element = {
  id: "4.4.5.1.3", level: 5, parent: E4_4_5_1,
  pcf_id: 21621,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Shipment, words: "one delivery to a customer's door" }, {
    parties: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    price: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to document service and customer service work", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
