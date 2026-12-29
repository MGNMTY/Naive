import { E12_4_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetAndPaymentRequest, ExternalRelationshipsAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../../records/types/counsel-work.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../../records/types/matter-budget.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11060, name: "Process payment for legal services"
// APQC PCF 8.0, element 11060, definition: "Making payments to legal advisers for their services. Payments include addressing issues or suits by customers, suppliers, competitors, bankers, government agencies, etc."
// Ours, printed from the slots below, name: "Settle each transaction for work done by an outside lawyer"
// Ours, printed from the slots below, definition: "Settle each transaction for work done by an outside lawyer, so that the money for work done by an outside lawyer moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record and the payment record. How much is stated by the invoice record. What entitles it is stated by the legal matter record and the invoice record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the spend register record and the journal entry record. It starts when the legal matter record is written, the counsel work record is written or the matter budget record is written. It reads the legal matter, budget, contract, counsel work, invoice, matter budget, party, payment, people, spend register and supplier records. It is held to the decision rights record. The external relationships agent performs it. It raises a budget and payment request."
export const e12_4_5_5: Element = {
  id: "12.4.5.5", level: 4, parent: E12_4_5,
  pcf_id: 11060,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "work done by an outside lawyer" }, {
    parties: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed([{ record: LegalMatter }, { record: Invoice }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed([{ record: SpendRegister }, { record: JournalEntry }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BudgetAndPaymentRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Contract, place: "inside" },
    { record: CounselWork, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MatterBudget, place: "inside" },
    { record: Party, place: "inside" },
    { record: Payment, place: "inside" },
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_4_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
