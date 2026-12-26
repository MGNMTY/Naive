import { E10_4_9 } from "../../../assets/handles.ts";
import { E9, E9_3_2, E9_3_4, E9_5 } from "../../handles.ts";
import { E7_7_1 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TaxTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, PayRunPaid, PayrollTaxFormsDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const FilingDateNear = owed("filing-date-near", "trigger", "a schedule with no module yet", "a filing date on an obligation nears");

// APQC PCF 8.0, element 10755, name: "Manage and process payroll taxes"
// APQC PCF 8.0, element 10755, definition: "Deducting and paying taxes from employees' salaries."
// Ours, printed from the slots below, name: "Pay and report the taxes on people's pay"
// Ours, printed from the slots below, definition: "Pay and report the taxes on people's pay, so that the right tax on people's pay is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the pay run record. How much is owed is stated by the pay run record. When it is filed and paid is stated by the tax registration record and the obligation record. The figure is proved by the pay run record and the payment record. The return is signed only by the filing record. It starts when a pay run is paid or a filing date on an obligation nears. It reads the pay run, tax registration, obligation and people records. It is held to the obligation record. The finance agent performs it. It writes the payment record. It records the payroll tax plan decision. It raises a request to file a return or report. It compiles payroll tax forms."
export const e9_5_3: Element = {
  id: "9.5.3", level: 3, parent: E9_5,
  pcf_id: 10755,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("pay and report", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: PayRun, words: "people's pay" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    amount: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    due: proposed([{ record: TaxRegistration }, { record: Obligation }], TEMPLATE_DRAFT),
    proof: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: Filing }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: PayrollTaxFormsDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Filing, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Obligation, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PayRunPaid },
    { kind: "schedule", ref: FilingDateNear },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E7_7_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
