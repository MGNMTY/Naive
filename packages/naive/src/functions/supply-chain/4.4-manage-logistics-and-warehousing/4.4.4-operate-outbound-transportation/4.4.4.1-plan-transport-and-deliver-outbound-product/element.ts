import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomsDeclarationRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_4 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10360, name: "Plan, transport, and deliver outbound product"
// APQC PCF 8.0, element 10360, definition: "Organizing the transportation and delivery of outbound products. Plan and organize the transportation, shipping, and delivery of the end products. Create a plan that specifies dispatch and delivery of the product to its destination, as well the transportation."
// Ours, printed from the slots below, name: "Plan and deliver each order for goods on their way to a customer"
// Ours, printed from the slots below, definition: "Plan and deliver each order for goods on their way to a customer, so that what was ordered of goods on their way to a customer arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record and the shipment record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the return authorisation record and the support case record. It starts when a shipment is packed or a carrier invoice arrives. It reads the shipment, sales order, supplier, procurement plan and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request."
export const e4_4_4_1: Element = {
  id: "4.4.4.1", level: 4, parent: E4_4_4,
  pcf_id: 10360,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("plan and deliver", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "goods on their way to a customer" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed([{ record: ReturnAuthorisation }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
