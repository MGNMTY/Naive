import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_4 } from "../../../handles.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../../../records/types/requisition.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10298, name: "Research/Resolve order exceptions"
// APQC PCF 8.0, element 10298, definition: "Identifying and resolving any exceptions. Address the internal needs/inquiries for materials that cannot be procured immediately. Research inquiries that require the need of exceptional materials."
// Ours, printed from the slots below, name: "Resolve each issue with a supplier order that does not match its delivery or its bill"
// Ours, printed from the slots below, definition: "Resolve each issue with a supplier order that does not match its delivery or its bill, so that what has gone wrong with a supplier order that does not match its delivery or its bill is put right, and does not come back. What went wrong is stated by the purchase order record. Whom it harms, and how badly, is stated by the requisition record. Why it happened is stated by the shipment record and the invoice record. What puts it right is stated by the purchase order record. Who answers for it is stated by nothing, because no record names who answers for putting an order right. That it is over is shown by the purchase order record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the purchase order, shipment and invoice records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the purchase order record."
export const e4_2_4_7: Element = {
  id: "4.2.4.7", level: 4, parent: E4_2_4,
  pcf_id: 10298,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("resolve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: PurchaseOrder, words: "a supplier order that does not match its delivery or its bill" }, {
    what: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Shipment }, { record: Invoice }], TEMPLATE_DRAFT),
    fix: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for putting an order right" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PurchaseOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
