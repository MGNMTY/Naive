import { E9_9_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FileRequest, FinanceAgent, FixedAssetTaxScheduleDocument, TaxReturnDocument } from "../../../../shared/owed.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10931, name: "Prepare tax returns"
// APQC PCF 8.0, element 10931, definition: "Preparing and submitting tax reports for every employee to the tax department in order to show the tax paid and deducted from their salaries in the year."
// Ours, printed from the slots below, name: "Prepare the report on tax owed at home for a period"
// Ours, printed from the slots below, definition: "Prepare the report on tax owed at home for a period, so that its readers know how tax owed at home for a period stands, and can trust the figures without asking again. Who reads it is stated by the tax registration record. What they decide with it is stated by the authority notice record. The period it covers is stated by the tax return record. What it says is stated by the tax return record. Its figures come from the journal entry record, the invoice record, the pay run record and the fixed-asset tax schedule record. When it is due is stated by the obligation record and the tax registration record. Who stands behind it is stated by the decision rights record. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry, invoice, pay run, fixed-asset tax schedule and obligation records. It is held to the obligation record. The finance agent performs it. It raises a request to file a return or report. It compiles tax return."
export const e9_9_2_2: Element = {
  id: "9.9.2.2", level: 4, parent: E9_9_2,
  pcf_id: 10931,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: TaxRegistration, words: "tax owed at home for a period" }, {
    readers: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    decides: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    period: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: Invoice }, { record: PayRun }, { record: FixedAssetTaxScheduleDocument }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TaxReturnDocument, type: "compiled", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("show the tax paid", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
