import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_1 } from "../../../../handles.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Customer } from "../../../../../../records/types/customer.record.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21620, name: "Create customer profile"
// APQC PCF 8.0, element 21620, definition: "Documenting the individual customer service requirements solicited, along with personal information of the customers, in order to generate customized profiles that hasten the delivery process."
// Ours, printed from the slots below, name: "Record the information about how each customer wants goods brought to the door"
// Ours, printed from the slots below, definition: "Record the information about how each customer wants goods brought to the door, so that anyone who may see it can rely on what is on record about how each customer wants goods brought to the door. What it says is stated by the shipment record. Where it comes from is stated by the relationship record and the sales order record. What it is used for is stated by the shipment record. That it is right is shown by nothing, because no record shows that the customer confirmed it. Who may see and change it is stated by the permission record. How long it is kept is stated by the access and retention decision. It starts when an outbound shipment needs last mile delivery. It reads the relationship record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1_2: Element = {
  id: "4.4.5.1.2", level: 5, parent: E4_4_5_1,
  pcf_id: 21620,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Customer, words: "how each customer wants goods brought to the door" }, {
    holds: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record shows that the customer confirmed it" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("generate customized profiles that hasten the delivery process", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
