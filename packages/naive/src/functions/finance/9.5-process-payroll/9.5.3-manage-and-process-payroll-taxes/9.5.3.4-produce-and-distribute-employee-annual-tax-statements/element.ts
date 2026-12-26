import { E9_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, PayrollTaxFormsDocument } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10867, name: "Produce and distribute employee annual tax statements"
// APQC PCF 8.0, element 10867, definition: "Providing tax deductions statements created by certified chartered accountants to every employee for their reference or refunds."
// Ours, printed from the slots below, name: "Prepare the report on each person's pay and tax for the year"
// Ours, printed from the slots below, definition: "Prepare the report on each person's pay and tax for the year, so that its readers know how each person's pay and tax for the year stands, and can trust the figures without asking again. Who reads it is stated by the people record. What they decide with it is stated by nothing, because each person uses it for a tax return of their own, which the business never sees. The period it covers is stated by the payroll tax forms record. What it says is stated by the payroll tax forms record. Its figures come from the pay run record and the tax registration record. When it is due is stated by the obligation record. Who stands behind it is stated by the element owners record. It starts when a pay run is paid or a filing date on an obligation nears. It reads the pay run, people, tax registration and obligation records. It is held to the obligation record. The finance agent performs it. It compiles payroll tax forms."
export const e9_5_3_4: Element = {
  id: "9.5.3.4", level: 4, parent: E9_5_3,
  pcf_id: 10867,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: People, words: "each person's pay and tax for the year" }, {
    readers: proposed({ record: People }, TEMPLATE_DRAFT),
    decides: proposed({ none: "each person uses it for a tax return of their own, which the business never sees" }, TEMPLATE_DRAFT),
    period: proposed({ record: PayrollTaxFormsDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: PayrollTaxFormsDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: PayRun }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayrollTaxFormsDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
