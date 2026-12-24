import { E9_7_4, E9_7_4_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DebtAndInvestmentReportDocument, FinanceAgent, FundingStrategyDecision, IssuerExposure, IssuerExposureComputation } from "../../../../shared/owed.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { FounderAgreement } from "../../../../../records/types/founder-agreement.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Raise } from "../../../../../records/types/raise.record.ts";

// APQC PCF 8.0, element 10913, name: "Produce debt and investment accounting transaction reports"
// APQC PCF 8.0, element 10913, definition: "Creating transactions report of loans and investments. Prepare and maintain records of loans and investment transactions."
// Ours, printed from the slots below, name: "Write the report on the business's borrowing, investments and ownership"
// Ours, printed from the slots below, definition: "Write the report on the business's borrowing, investments and ownership, so that its readers know how the business's borrowing, investments and ownership stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the funding strategy decision. The period it covers is stated by the debt and investment report record. What it says is stated by the debt and investment report record and the ownership record. Its figures come from the financial instrument record, the ownership record, the raise record and issuer exposure, which activity 9.7.4.4 computes. When it is due is stated by nothing, because no record sets when this report is due. Who stands behind it is stated by the artifact record. It starts when the financial instrument record is written, the raise record is written or the issuer exposure record is written. It reads the financial instrument, ownership, raise, people and issuer exposure records. It is held to the founder agreement record. The finance agent performs it. It writes the journal entry and ownership records. It compiles debt and investment report."
export const e9_7_4_7: Element = {
  id: "9.7.4.7", level: 4, parent: E9_7_4,
  pcf_id: 10913,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialInstrument, words: "the business's borrowing, investments and ownership" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ decision: FundingStrategyDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: DebtAndInvestmentReportDocument }, TEMPLATE_DRAFT),
    content: proposed([{ record: DebtAndInvestmentReportDocument }, { record: Ownership }], TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialInstrument }, { record: Ownership }, { record: Raise }, { computed: IssuerExposureComputation, from: E9_7_4_4 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when this report is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Ownership, type: "stored", place: "inside" },
    { record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Raise, place: "inside" },
    { record: People, place: "inside" },
    { record: IssuerExposure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: FounderAgreement, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
