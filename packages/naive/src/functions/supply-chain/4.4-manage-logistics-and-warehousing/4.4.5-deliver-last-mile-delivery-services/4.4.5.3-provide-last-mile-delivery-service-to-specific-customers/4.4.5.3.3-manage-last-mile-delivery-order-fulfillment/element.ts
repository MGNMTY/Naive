import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_3 } from "../../../../handles.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21628, name: "Manage last mile delivery order fulfillment"
// APQC PCF 8.0, element 21628, definition: "Handling and managing orders fulfilled, along with the orders are not or partially fulfilled to track the order fulfillment progress. Use electronic devices such as trackers and GPS in order track and ensure delivery of the orders."
// Ours, printed from the slots below, name: "Follow each order for a door delivery that is under way"
// Ours, printed from the slots below, definition: "Follow each order for a door delivery that is under way, so that what was ordered of a door delivery that is under way arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record and the shipment record. What is ordered, and how much, is stated by the shipment record. What it costs is stated by the shipment record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the support case record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_3_3: Element = {
  id: "4.4.5.3.3", level: 5, parent: E4_4_5_3,
  pcf_id: 21628,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Shipment, words: "a door delivery that is under way" }, {
    parties: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    price: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to track the order fulfillment progress", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
