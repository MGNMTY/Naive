import { E6_2_4, E6_2_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CustomerServiceAgent, ReceiveStockRequest, RefundDecision, RefundPaymentRequest } from "../../../../shared/owed.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20095, name: "Process return and record reason"
// APQC PCF 8.0, element 20095, definition: "Notating the reason for the return of the product."
// Ours, printed from the slots below, name: "Record the information about goods that customers sent back, and why"
// Ours, printed from the slots below, definition: "Record the information about goods that customers sent back, and why, so that anyone who may see it can rely on what is on record about goods that customers sent back, and why. What it says is stated by the return authorisation record. Where it comes from is stated by the return authorisation record and the sales order record. What it is used for is stated by a request to refund payment that activity 6.2.4.2 raises and a request to receive stock that activity 6.2.4.2 raises. That it is right is shown by the sales order record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the refund decision is taken. It reads the return authorisation, refund, sales order, product, support case and returned item records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the return authorisation and returned item records. It raises a request to refund payment and a request to receive stock."
export const e6_2_4_2: Element = {
  id: "6.2.4.2", level: 4, parent: E6_2_4,
  pcf_id: 20095,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ReturnAuthorisation, words: "goods that customers sent back, and why" }, {
    holds: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    source: proposed([{ record: ReturnAuthorisation }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed([{ request: RefundPaymentRequest, raised_by: E6_2_4_2 }, { request: ReceiveStockRequest, raised_by: E6_2_4_2 }], TEMPLATE_DRAFT),
    correct: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundPaymentRequest, type: "stored", place: "inside" },
    { record: ReceiveStockRequest, type: "stored", place: "inside" },
    { record: ReturnedItem, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ReturnAuthorisation, place: "inside" },
    { record: RefundDecision, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ReturnedItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
