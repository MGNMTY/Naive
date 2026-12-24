import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_5 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21618, name: "Confirm specific last mile delivery service requirements for individual customer"
// APQC PCF 8.0, element 21618, definition: "Acquiring or soliciting information about specific service requirements for individual customers through the customer service function. Obtain information about customer specific requests, process these requests, and create customer profiles to generate a service order."
// Ours, printed from the slots below, name: "Confirm each requirement of a delivery to one customer's door"
// Ours, printed from the slots below, definition: "Confirm each requirement of a delivery to one customer's door, so that whoever makes a delivery to one customer's door, and whoever checks it, mean the same thing by done. What must hold is stated by the shipment record. Where it comes from is stated by the sales order record and the relationship record. What must meet it is stated by the shipment record. By when it must hold is stated by the shipment record. That it holds is shown by the shipment record. It is changed or dropped by nothing, because no record says who may change what a customer asked for. It starts when an outbound shipment needs last mile delivery. It reads the shipment, sales order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1: Element = {
  id: "4.4.5.1", level: 4, parent: E4_4_5,
  pcf_id: 21618,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Shipment, words: "a delivery to one customer's door" }, {
    must_hold: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    due: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    check: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may change what a customer asked for" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
