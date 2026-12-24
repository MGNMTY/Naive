import { E9_3_2_8, E9_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, FinanceAgent, TrialBalance, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";

// APQC PCF 8.0, element 10838, name: "Prepare consolidated financial statements"
// APQC PCF 8.0, element 10838, definition: "Making final accounts for all units of company together. Prepare combined financial statements of a parent company and its subsidiaries (i.e., separate legal entities controlled by a parent company) showing assets, liabilities, equity, income, expenses, and cash flows."
// Ours, printed from the slots below, name: "Prepare the report on the financial position of all units taken together"
// Ours, printed from the slots below, definition: "Prepare the report on the financial position of all units taken together, so that its readers know how the financial position of all units taken together stands, and can trust the figures without asking again. Who reads it is stated by nothing, because a statement does not say who reads it, and each report made from it does. What they decide with it is stated by nothing, because no record says what is decided with a statement for all units together. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record, trial balance, which activity 9.3.2.8 computes, the exchange rate record and the ownership record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account, trial balance, exchange rate and ownership records. It is held to the accounting policies record. The finance agent performs it. It writes the financial statement record."
export const e9_3_4_2: Element = {
  id: "9.3.4.2", level: 4, parent: E9_3_4,
  pcf_id: 10838,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialStatement, words: "the financial position of all units taken together" }, {
    readers: proposed({ none: "a statement does not say who reads it, and each report made from it does" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with a statement for all units together" }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { computed: TrialBalanceComputation, from: E9_3_2_8 }, { record: ExchangeRate }, { record: Ownership }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialStatement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: TrialBalance, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccountingPoliciesControl, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
