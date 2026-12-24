import { E9_3_2, E9_3_2_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TrialBalance, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";

// APQC PCF 8.0, element 10826, name: "Prepare trial balance"
// APQC PCF 8.0, element 10826, definition: "Balancing debit and credit balances of trial balance to preparing final accounts. Calculate the total debits and credits in company's accounts. Correspond the sum of all debits with the sum of all credits. Adjust entries as appropriate."
// Ours, printed from the slots below, name: "Prepare the report on the balance of every account at the end of a period"
// Ours, printed from the slots below, definition: "Prepare the report on the balance of every account at the end of a period, so that its readers know how the balance of every account at the end of a period stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the trial balance. What they decide with it is stated by the journal entry record. The period it covers is stated by trial balance, which activity 9.3.2.8 computes. What it says is stated by trial balance, which activity 9.3.2.8 computes. Its figures come from the journal entry record and the ledger account record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the element owners record. It starts when the journal entry record is written or the ledger account record is written. It reads the journal entry and ledger account records. It is held to the accounting policies record. The finance agent performs it. It computes trial balance."
export const e9_3_2_8: Element = {
  id: "9.3.2.8", level: 4, parent: E9_3_2,
  pcf_id: 10826,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: TrialBalance, words: "the balance of every account at the end of a period" }, {
    readers: proposed({ none: "no record says who reads the trial balance" }, TEMPLATE_DRAFT),
    decides: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    period: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    content: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: LedgerAccount }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrialBalance, type: "computed", place: "inside", by: TrialBalanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
