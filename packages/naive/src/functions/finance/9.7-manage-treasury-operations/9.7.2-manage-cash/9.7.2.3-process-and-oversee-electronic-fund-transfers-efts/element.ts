import { E9_7_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, TreasuryPolicyControl } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { PayeeAccountCheck } from "../../../../../records/types/payee-account-check.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10895, name: "Process and oversee electronic fund transfers (EFTs)"
// APQC PCF 8.0, element 10895, definition: "Supervising all online transactions."
// Ours, printed from the slots below, name: "Send each transaction for a bank transfer"
// Ours, printed from the slots below, definition: "Send each transaction for a bank transfer, so that the money for a bank transfer moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the money account record is written. It reads the payment, money account and connection records. It is held to the treasury policy and decision rights records. The founder performs it. It writes the payment and payee account check records."
export const e9_7_2_3: Element = {
  id: "9.7.2.3", level: 4, parent: E9_7_2,
  pcf_id: 10895,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a bank transfer" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: PayeeAccountCheck, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TreasuryPolicyControl, source: E9_7_2 },
    { ref: DecisionRights, source: E9_7_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
