import { E9_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CostVariance, FinanceAgent, ManagementReportDocument } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { VarianceExplanation } from "../../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 10840, name: "Perform consolidated reporting/review of cost management reports"
// APQC PCF 8.0, element 10840, definition: "Making reports for all units to help higher management in decision making. Prepare combined financial statements of a parent company and its all subsidiaries (separate legal entities controlled by a parent company) showing assets, liabilities, equity, income, expenses and cash flows, and also going through periodic reports which shows the actual and estimated costs and their variances."
// Ours, printed from the slots below, name: "Prepare the report on the whole business's cost and progress against its goals"
// Ours, printed from the slots below, definition: "Prepare the report on the whole business's cost and progress against its goals, so that its readers know how the whole business's cost and progress against its goals stands, and can trust the figures without asking again. Who reads it is stated by the people record. What they decide with it is stated by nothing, because no record says what the leaders decide with it. The period it covers is stated by the management report record. What it says is stated by the management report record. Its figures come from the financial statement record, the journal entry record and the goal record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the element owners record. It starts when the financial statement record is written. It reads the financial statement, journal entry, ledger account, budget, policy, forecast and goal records. It is held to the publication policy record. The finance agent performs it. It writes the variance explanation record. It compiles management report."
export const e9_3_4_4: Element = {
  id: "9.3.4.4", level: 4, parent: E9_3_4,
  pcf_id: 10840,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: CostVariance, words: "the whole business's cost and progress against its goals" }, {
    readers: proposed({ record: People }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what the leaders decide with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ManagementReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ManagementReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: JournalEntry }, { record: Goal }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how soon after a period ends this is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ManagementReportDocument, type: "compiled", place: "inside" },
    { record: VarianceExplanation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to help higher management in decision making", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
