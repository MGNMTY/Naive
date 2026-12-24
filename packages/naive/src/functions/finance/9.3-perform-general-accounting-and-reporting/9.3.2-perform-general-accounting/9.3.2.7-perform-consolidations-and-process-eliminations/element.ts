import { E9_3_2, E9_3_2_8 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, FinanceAgent, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 10825, name: "Perform consolidations and process eliminations"
// APQC PCF 8.0, element 10825, definition: "Aggregating different processes in the business. Eliminate discontinued processes."
// Ours, printed from the slots below, name: "Combine the accounts for all companies in the group"
// Ours, printed from the slots below, definition: "Combine the accounts for all companies in the group, so that what came in and went out for all companies in the group can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with nothing, because no record holds what combined accounts are checked against once dealings inside the group are taken out. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the journal entry, ledger account and exchange rate records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_7: Element = {
  id: "9.3.2.7", level: 4, parent: E9_3_2,
  pcf_id: 10825,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("combine", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: LedgerAccount, words: "all companies in the group" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ none: "no record holds what combined accounts are checked against once dealings inside the group are taken out" }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
