import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_1 } from "../../../../handles.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Customer } from "../../../../../../records/types/customer.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21619, name: "Process customer request"
// APQC PCF 8.0, element 21619, definition: "Soliciting or acquiring information using various sources such as databases, customer interactions, and customer request forms. Hand them further up the hierarchy to deal with them. Categorize the user's request, determining if the request is supportable and prioritizing the request."
// Ours, printed from the slots below, name: "Answer each request for a particular time, place or way of delivery"
// Ours, printed from the slots below, definition: "Answer each request for a particular time, place or way of delivery, so that whoever asks for a particular time, place or way of delivery gets a fair answer in time. Who asks is stated by the sales order record. What is asked is stated by the sales order record. What entitles them to it is stated by the sales order record and the policy record. Who may answer it is stated by nothing, because no record says who answers a customer's delivery request. By when it is answered is stated by the sales order record. The answer, and why, is stated by the shipment record. It starts when an outbound shipment needs last mile delivery. It reads the sales order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1_1: Element = {
  id: "4.4.5.1.1", level: 5, parent: E4_4_5_1,
  pcf_id: 21619,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.42), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Customer, words: "a particular time, place or way of delivery" }, {
    asker: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    asked: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SalesOrder }, { record: Policy }], TEMPLATE_DRAFT),
    answered_by: proposed({ none: "no record says who answers a customer's delivery request" }, TEMPLATE_DRAFT),
    due: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    answer: proposed({ record: Shipment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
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
