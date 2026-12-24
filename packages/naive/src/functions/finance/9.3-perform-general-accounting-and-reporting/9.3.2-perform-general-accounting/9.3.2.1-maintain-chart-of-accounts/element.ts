import { E9_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, FinanceAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10819, name: "Maintain chart of accounts"
// APQC PCF 8.0, element 10819, definition: "Preparing trial balance account from general ledgers. List all accounts used in the general ledger. Alter accounts according to business requirements."
// Ours, printed from the slots below, name: "Keep the classification of amounts in the books"
// Ours, printed from the slots below, definition: "Keep the classification of amounts in the books, so that two people put the same amounts in the books in the same group. The groups are stated by the ledger account record. Which group is part of which is stated by the ledger account record. What puts a thing in a group is stated by the ledger account record and the policy record. Who relies on it is stated by the journal entry record and the financial statement record. It is changed only by the permission record. It starts when an invoice is sent, a payment settles, a pay run is paid or a period ends. It reads the ledger account and connection records. It is held to the accounting policies record. The finance agent performs it. It writes the ledger account record."
export const e9_3_2_1: Element = {
  id: "9.3.2.1", level: 4, parent: E9_3_2,
  pcf_id: 10819,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: LedgerAccount, words: "amounts in the books" }, {
    groups: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    order: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    test: proposed([{ record: LedgerAccount }, { record: Policy }], TEMPLATE_DRAFT),
    used_by: proposed([{ record: JournalEntry }, { record: FinancialStatement }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LedgerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
