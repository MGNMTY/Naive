import { E9_6_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10876, name: "Process payments"
// APQC PCF 8.0, element 10876, definition: "Making payments for products/services on due dates (payment cycle) decided by parties involved."
// Ours, printed from the slots below, name: "Send each transaction for a supplier's bill approved for payment"
// Ours, printed from the slots below, definition: "Send each transaction for a supplier's bill approved for payment, so that the money for a supplier's bill approved for payment moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the invoice record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when the invoice record is written. It reads the payment, invoice, money account and connection records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_6_1_8: Element = {
  id: "9.6.1.8", level: 4, parent: E9_6_1,
  pcf_id: 10876,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a supplier's bill approved for payment" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_6_1 },
    { ref: Delegation, source: E9_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
