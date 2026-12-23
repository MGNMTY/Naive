import { E9_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BankSyncReportedMoneyIn, FinanceAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10800, name: "Receive/Deposit customer payments"
// APQC PCF 8.0, element 10800, definition: "Collecting cash from customers. Deposit it into bank account. Make entries into the books of accounts."
// Ours, printed from the slots below, name: "Take in each transaction for a customer's payment"
// Ours, printed from the slots below, definition: "Take in each transaction for a customer's payment, so that the money for a customer's payment moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the payment record. It is approved by nothing, because money coming in needs no approval. Where it is booked is stated by the journal entry record. It starts when the bank sync reports money in. It reads the connection and money account records. It is held to the AR policy record. The finance agent performs it. It writes the payment record."
export const e9_2_3_2: Element = {
  id: "9.2.3.2", level: 4, parent: E9_2_3,
  pcf_id: 10800,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.41), content: proposed("take in", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a customer's payment" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "money coming in needs no approval" }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: BankSyncReportedMoneyIn }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
