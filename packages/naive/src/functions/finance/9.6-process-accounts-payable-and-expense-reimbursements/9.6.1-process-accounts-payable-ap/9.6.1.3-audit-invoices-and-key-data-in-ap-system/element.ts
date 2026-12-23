import { E9_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10871, name: "Audit invoices and key data in AP system"
// APQC PCF 8.0, element 10871, definition: "Monitoring and evaluating bills registered in accounts books. Check all invoices. Maintain records."
// Ours, printed from the slots below, name: "Make the assessment of a bill already on the books"
// Ours, printed from the slots below, definition: "Make the assessment of a bill already on the books, so that whether a bill already on the books is good enough is known from evidence, and something is done about it. What is looked at is stated by the invoice record. It is held against the supplier record and the spend register record. The evidence is stated by the invoice record. What was found is stated by the invoice record. Who judges is stated by the process record. What is done about it is stated by the invoice record. It starts when a bill arrives or a bill falls due. It reads the invoice, supplier and spend register records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the invoice record."
export const e9_6_1_3: Element = {
  id: "9.6.1.3", level: 4, parent: E9_6_1,
  pcf_id: 10871,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Invoice, words: "a bill already on the books" }, {
    of: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    against: proposed([{ record: Supplier }, { record: SpendRegister }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    found: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ record: Invoice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
