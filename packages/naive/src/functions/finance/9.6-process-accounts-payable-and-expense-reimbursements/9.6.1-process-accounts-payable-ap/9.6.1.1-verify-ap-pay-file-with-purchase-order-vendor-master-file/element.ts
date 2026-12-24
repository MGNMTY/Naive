import { E9_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10869, name: "Verify AP pay file with purchase order vendor master file"
// APQC PCF 8.0, element 10869, definition: "Matching records of bills to be paid with accounts. Check accounts payable entries with vendor's account for every payment made."
// Ours, printed from the slots below, name: "Make the assessment of the match between a bill, its order and its supplier"
// Ours, printed from the slots below, definition: "Make the assessment of the match between a bill, its order and its supplier, so that whether the match between a bill, its order and its supplier is good enough is known from evidence, and something is done about it. What is looked at is stated by the invoice record. It is held against the purchase order record and the supplier record. The evidence is stated by the invoice record. What was found is stated by the invoice record. Who judges is stated by the process record. What is done about it is stated by the invoice record. It starts when a bill arrives or a bill falls due. It reads the supplier, purchase order and invoice records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the invoice record."
export const e9_6_1_1: Element = {
  id: "9.6.1.1", level: 4, parent: E9_6_1,
  pcf_id: 10869,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Invoice, words: "the match between a bill, its order and its supplier" }, {
    of: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    against: proposed([{ record: PurchaseOrder }, { record: Supplier }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    found: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ record: Invoice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
