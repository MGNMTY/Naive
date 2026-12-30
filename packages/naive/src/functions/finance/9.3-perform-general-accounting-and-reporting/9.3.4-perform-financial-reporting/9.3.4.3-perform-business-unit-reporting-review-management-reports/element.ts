import { E9_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, ManagementReportDocument } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { VarianceExplanation } from "../../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 10839, name: "Perform business unit reporting/review management reports"
// APQC PCF 8.0, element 10839, definition: "Making reports for units/subsidiaries to help management in decision making. Prepare financial statements (balance sheets, income statements, cash flow statements, and statements of shareholders' equity) for a single unit of a business. Break down profits and losses by function/unit, clients, products, and region."
// Ours, printed from the slots below, name: "Prepare the report on each unit's progress against its goals"
// Ours, printed from the slots below, definition: "Prepare the report on each unit's progress against its goals, so that its readers know how each unit's progress against its goals stands, and can trust the figures without asking again. Who reads it is stated by the org unit record. What they decide with it is stated by nothing, because no record says what the head of a unit decides with it. The period it covers is stated by the management report record. What it says is stated by the management report record. Its figures come from the financial statement record, the journal entry record and the goal record. When it is due is stated by nothing, because no record says how soon after a period ends this is due. Who stands behind it is stated by the element owners record. It starts when the financial statement record is written. It reads the financial statement, journal entry, ledger account, budget, forecast and goal records. It is held to the publication policy record. The finance agent performs it. It writes the variance explanation record. It compiles management report."
export const e9_3_4_3: Element = {
  id: "9.3.4.3", level: 4, parent: E9_3_4,
  pcf_id: 10839,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: OrgUnit, words: "each unit's progress against its goals" }, {
    readers: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what the head of a unit decides with it" }, TEMPLATE_DRAFT),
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
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to help management in decision making", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
