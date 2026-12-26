import { E9_3_2_8, E9_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountingPoliciesControl, FinanceAgent, TrialBalance, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { GroupCompany } from "../../../../../records/types/group-company.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";

// APQC PCF 8.0, element 14074, name: "Perform legal and management consolidation"
// APQC PCF 8.0, element 14074, definition: "Carrying out activities associated with legal and management consolidation. Legal consolidation can include currency conversion, balance carry forward, and consolidation of journal entries. Management consolidation can include reporting on financials on a reporting cycle basis to gauge the performance of the organization."
// Ours, printed from the slots below, name: "Combine the report on the group by legal company and by managed unit"
// Ours, printed from the slots below, definition: "Combine the report on the group by legal company and by managed unit, so that its readers know how the group by legal company and by managed unit stands, and can trust the figures without asking again. Who reads it is stated by nothing, because a statement does not say who reads it, and each report made from it does. What they decide with it is stated by nothing, because no record says what is decided with the combined statements. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record, trial balance, which activity 9.3.2.8 computes, the exchange rate record and the ownership record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the decision rights record. It starts when a period ends. It reads the journal entry, ledger account, trial balance, exchange rate and ownership records. It is held to the accounting policies record. The finance agent performs it. It writes the financial statement and group company records."
export const e9_3_4_8: Element = {
  id: "9.3.4.8", level: 4, parent: E9_3_4,
  pcf_id: 14074,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("combine", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialStatement, words: "the group by legal company and by managed unit" }, {
    readers: proposed({ none: "a statement does not say who reads it, and each report made from it does" }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what is decided with the combined statements" }, TEMPLATE_DRAFT),
    period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { computed: TrialBalanceComputation, from: E9_3_2_8 }, { record: ExchangeRate }, { record: Ownership }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialStatement, type: "stored", place: "inside" },
    { record: GroupCompany, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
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
