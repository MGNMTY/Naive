import { E9_1_4_2, E9_3_2, E9_3_2_8 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, CostDriverMeasuresComputation, FinanceAgent, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 10821, name: "Process allocations"
// APQC PCF 8.0, element 10821, definition: "Allocating funds across functions. Apportion funds in line with the budgets created. Formalize allocations in centralized internal records."
// Ours, printed from the slots below, name: "Post to the accounts for costs shared by several parts of the business"
// Ours, printed from the slots below, definition: "Post to the accounts for costs shared by several parts of the business, so that what came in and went out for costs shared by several parts of the business can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with cost driver measures, which activity 9.1.4.2 computes. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the journal entry and ledger account records. It is held to the accounting policies record. The finance agent performs it. It writes the journal entry record."
export const e9_3_2_3: Element = {
  id: "9.3.2.3", level: 4, parent: E9_3_2,
  pcf_id: 10821,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: OrgUnit, words: "costs shared by several parts of the business" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
