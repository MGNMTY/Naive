import { E9_7_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TreasuryPolicyControl } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";

// APQC PCF 8.0, element 10902, name: "Manage and facilitate inter-company borrowing transactions"
// APQC PCF 8.0, element 10902, definition: "Arranging loans for subsidiaries from in-house banks."
// Ours, printed from the slots below, name: "Arrange each transaction for a loan between two companies in the group"
// Ours, printed from the slots below, definition: "Arrange each transaction for a loan between two companies in the group, so that the money for a loan between two companies in the group moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the ledger account record. How much is stated by the journal entry record. What entitles it is stated by the contract record. When it is due, and when it moved, is stated by the journal entry record and the contract record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the money account record is written. It reads the money account and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the journal entry record."
export const e9_7_3_2: Element = {
  id: "9.7.3.2", level: 4, parent: E9_7_3,
  pcf_id: 10902,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: JournalEntry, words: "a loan between two companies in the group" }, {
    parties: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    amount: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    reason: proposed({ record: Contract }, TEMPLATE_DRAFT),
    date: proposed([{ record: JournalEntry }, { record: Contract }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
