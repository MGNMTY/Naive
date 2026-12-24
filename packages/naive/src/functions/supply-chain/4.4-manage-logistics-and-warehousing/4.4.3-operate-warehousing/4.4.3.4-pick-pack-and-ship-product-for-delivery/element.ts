import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StockPosition, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_3 } from "../../../handles.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10356, name: "Pick, pack, and ship product for delivery"
// APQC PCF 8.0, element 10356, definition: "Packing and shipping the product to deliver to the customer. Take care of the internal and external packaging of the products in order to ensure safe transportation of the products from the warehouse to delivery locations. Notify the ERP system and/or Accounts Receivable Dept."
// Ours, printed from the slots below, name: "Pack and send each order for goods picked from the warehouse"
// Ours, printed from the slots below, definition: "Pack and send each order for goods picked from the warehouse, so that what was ordered of goods picked from the warehouse arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the sales order record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the return authorisation record and the support case record. It starts when the stock position record is written. It reads the sales order, stock position and lot records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_3_4: Element = {
  id: "4.4.3.4", level: 4, parent: E4_4_3,
  pcf_id: 10356,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.49), content: proposed("pack and send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "goods picked from the warehouse" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed([{ record: ReturnAuthorisation }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure safe transportation of the products from the warehouse to delivery locations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
