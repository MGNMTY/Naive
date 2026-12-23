import { E9_3_2, E9_3_2_8 } from "../../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, FinanceAgent, PeriodEnded, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 10822, name: "Process period end adjustments"
// APQC PCF 8.0, element 10822, definition: "Updating journal entries to adjust the balance of income and expenses at the end of an accounting period."
// Ours, printed from the slots below, name: "Adjust the accounts for income and costs that belong to the period being closed"
// Ours, printed from the slots below, definition: "Adjust the accounts for income and costs that belong to the period being closed, so that what came in and went out for income and costs that belong to the period being closed can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the invoice record and the fixed asset record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when a period ends. It reads the journal entry, ledger account, fixed asset and invoice records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_4: Element = {
  id: "9.3.2.4", level: 4, parent: E9_3_2,
  pcf_id: 10822,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: JournalEntry, words: "income and costs that belong to the period being closed" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Invoice }, { record: FixedAsset }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
