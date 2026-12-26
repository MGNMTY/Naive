import { E9_6_1, E9_6_1_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, Payables, PayablesComputation } from "../../../../shared/owed.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10875, name: "Research/Resolve payable exceptions"
// APQC PCF 8.0, element 10875, definition: "Resolving any atypical or inconsistent situation concerning payments to be made by the organization. Address any exceptional case of accounts payable on an ad hoc basis, by seeking counsel or carrying out any necessary research."
// Ours, printed from the slots below, name: "Resolve each issue with paying a supplier's bill"
// Ours, printed from the slots below, definition: "Resolve each issue with paying a supplier's bill, so that what has gone wrong with paying a supplier's bill is put right, and does not come back. What went wrong is stated by payables, which activity 9.6.1.7 computes and the invoice record. Whom it harms, and how badly, is stated by the invoice record. Why it happened is stated by nothing, because a bill can be marked disputed but nothing on it says why. What puts it right is stated by the payment record. Who answers for it is stated by the process record. That it is over is shown by payables, which activity 9.6.1.7 computes. It starts when the invoice record is written or the payment record is written. It reads the invoice, payment, purchase order and supplier records. It is held to the decision rights and delegation records. The finance agent performs it. It computes payables."
export const e9_6_1_7: Element = {
  id: "9.6.1.7", level: 4, parent: E9_6_1,
  pcf_id: 10875,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Invoice, words: "paying a supplier's bill" }, {
    what: proposed([{ computed: PayablesComputation, from: E9_6_1_7 }, { record: Invoice }], TEMPLATE_DRAFT),
    harmed: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    cause: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    fix: proposed({ record: Payment }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: PayablesComputation, from: E9_6_1_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Payables, type: "computed", place: "inside", by: PayablesComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
