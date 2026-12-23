import { E9_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10905, name: "Manage internal payments and netting transactions"
// APQC PCF 8.0, element 10905, definition: "Taking care of all business outflows and recording as whole. Manage making all payments for the organization and its units or subsidiaries. Track in books of accounts of parent company."
// Ours, printed from the slots below, name: "Settle each transaction for what is left after companies in the group set off what they owe each other"
// Ours, printed from the slots below, definition: "Settle each transaction for what is left after companies in the group set off what they owe each other, so that the money for what is left after companies in the group set off what they owe each other moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record and the ledger account record. How much is stated by the journal entry record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the journal entry record. It is approved by nothing, because no record says who approves setting these sums off. Where it is booked is stated by the journal entry record. It starts when the payment record is written or the money account record is written. It reads the payment, money account and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the journal entry record."
export const e9_7_3_5: Element = {
  id: "9.7.3.5", level: 4, parent: E9_7_3,
  pcf_id: 10905,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: JournalEntry, words: "what is left after companies in the group set off what they owe each other" }, {
    parties: proposed([{ record: Payment }, { record: LedgerAccount }], TEMPLATE_DRAFT),
    amount: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no record says who approves setting these sums off" }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
