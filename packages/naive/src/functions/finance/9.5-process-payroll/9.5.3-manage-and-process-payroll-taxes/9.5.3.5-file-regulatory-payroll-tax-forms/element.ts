import { E9_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FileRequest, FinanceAgent, PayrollTaxFormsDocument } from "../../../../shared/owed.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10868, name: "File regulatory payroll tax forms"
// APQC PCF 8.0, element 10868, definition: "Filling taxes and highlighting different sources of income and expenditures made."
// Ours, printed from the slots below, name: "File the report on payroll tax for each tax authority"
// Ours, printed from the slots below, definition: "File the report on payroll tax for each tax authority, so that its readers know how payroll tax for each tax authority stands, and can trust the figures without asking again. Who reads it is stated by the tax registration record. What they decide with it is stated by nothing, because no record says what the authority decides with it. The period it covers is stated by the payroll tax forms record and the filing record. What it says is stated by the payroll tax forms record. Its figures come from the pay run record and the payment record. When it is due is stated by the tax registration record and the obligation record. Who stands behind it is stated by the filing record. It starts when the payment record is written. It reads the pay run, payment, tax registration and obligation records. It is held to the obligation record. The finance agent performs it. It raises a request to file a return or report. It compiles payroll tax forms."
export const e9_5_3_5: Element = {
  id: "9.5.3.5", level: 4, parent: E9_5_3,
  pcf_id: 10868,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("file", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Filing, words: "payroll tax for each tax authority" }, {
    readers: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what the authority decides with it" }, TEMPLATE_DRAFT),
    period: proposed([{ record: PayrollTaxFormsDocument }, { record: Filing }], TEMPLATE_DRAFT),
    content: proposed({ record: PayrollTaxFormsDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    due: proposed([{ record: TaxRegistration }, { record: Obligation }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: Filing }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PayrollTaxFormsDocument, type: "compiled", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: Payment, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
