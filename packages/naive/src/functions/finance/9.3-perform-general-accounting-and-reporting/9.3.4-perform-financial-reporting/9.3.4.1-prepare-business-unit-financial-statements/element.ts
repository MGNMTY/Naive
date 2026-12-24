import { E9_3_2_8, E9_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, FinanceAgent, TrialBalance, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";

// APQC PCF 8.0, element 10837, name: "Prepare business unit financial statements"
// APQC PCF 8.0, element 10837, definition: "Making reports of subsidiaries units to show profits generated from them. Prepare financial statements (balance sheets, income statements, cash flow statements and statements of shareholders' equity) for a single unit of a business."
// Ours, printed from the slots below, name: "Prepare the report on each unit's financial position"
// Ours, printed from the slots below, definition: "Prepare the report on each unit's financial position, so that its readers know how each unit's financial position stands, and can trust the figures without asking again. Who reads it is stated by nothing, because a statement does not say who reads it, and each report made from it does. What they decide with it is stated by nothing, because no record says what is decided with a statement for one unit. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record, the ledger account record and trial balance, which activity 9.3.2.8 computes. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account and trial balance records. It is held to the accounting policies record. The finance agent performs it. It writes the financial statement record."
export const e9_3_4_1: Element = {
  id: "9.3.4.1", level: 4, parent: E9_3_4,
  pcf_id: 10837,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: OrgUnit, words: "each unit's financial position" }, {
    readers: proposed({ none: "a statement does not say who reads it, and each report made from it does" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with a statement for one unit" }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: LedgerAccount }, { computed: TrialBalanceComputation, from: E9_3_2_8 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialStatement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TrialBalance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
