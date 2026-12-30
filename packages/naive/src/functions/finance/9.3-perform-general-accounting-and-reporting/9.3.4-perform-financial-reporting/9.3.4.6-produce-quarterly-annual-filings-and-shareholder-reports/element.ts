import { E9_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, RegulatoryReportDocument, ShareholderReportDocument } from "../../../../shared/owed.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10842, name: "Produce quarterly/annual filings and shareholder reports"
// APQC PCF 8.0, element 10842, definition: "Making and presenting financial reports to stakeholders. Create annual and quarterly financial statements for reporting purposes. Prepare shareholder reports with details of the profit-and-loss account, balance sheet, and past year's business activities."
// Ours, printed from the slots below, name: "Produce the report on the past quarter or year for shareholders and public filing"
// Ours, printed from the slots below, definition: "Produce the report on the past quarter or year for shareholders and public filing, so that its readers know how the past quarter or year for shareholders and public filing stands, and can trust the figures without asking again. Who reads it is stated by the ownership record and the obligation record. What they decide with it is stated by nothing, because no record says what shareholders decide with it. The period it covers is stated by the shareholder report record. What it says is stated by the shareholder report record and the regulatory report record. Its figures come from the financial statement record and the ownership record. When it is due is stated by the obligation record. Who stands behind it is stated by the publication policy record and the filing record. It starts when the financial statement record is written. It reads the financial statement, ownership, obligation and risk records. It is held to the publication policy record. The finance agent performs it. It writes the request record. It compiles shareholder report and regulatory report."
export const e9_3_4_6: Element = {
  id: "9.3.4.6", level: 4, parent: E9_3_4,
  pcf_id: 10842,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Ownership, words: "the past quarter or year for shareholders and public filing" }, {
    readers: proposed([{ record: Ownership }, { record: Obligation }], TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what shareholders decide with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: ShareholderReportDocument }, TEMPLATE_DRAFT),
    content: proposed([{ record: ShareholderReportDocument }, { record: RegulatoryReportDocument }], TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: Ownership }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed([{ record: PublicationPolicy }, { record: Filing }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ShareholderReportDocument, type: "compiled", place: "inside" },
    { record: RegulatoryReportDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
