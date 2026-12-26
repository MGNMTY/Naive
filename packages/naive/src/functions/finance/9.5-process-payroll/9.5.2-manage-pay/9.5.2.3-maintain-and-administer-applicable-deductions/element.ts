import { E9_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BenefitEnrollment, FinanceAgent } from "../../../../shared/owed.ts";
import { PayDeduction } from "../../../../../records/types/pay-deduction.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10860, name: "Maintain and administer applicable deductions"
// APQC PCF 8.0, element 10860, definition: "Processing salary deductions for tax purposes. Keep and manage the details of every employee's salary deductions based on their expenses and investments during the year."
// Ours, printed from the slots below, name: "Keep the information about each amount taken out of a person's pay"
// Ours, printed from the slots below, definition: "Keep the information about each amount taken out of a person's pay, so that anyone who may see it can rely on what is on record about each amount taken out of a person's pay. What it says is stated by the pay run record. Where it comes from is stated by the tax registration record and the benefit enrollment record. What it is used for is stated by the payment record. That it is right is shown by the pay deduction record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long pay details are kept. It starts when a pay period ends. It reads the pay run, people and tax registration records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run and pay deduction records."
export const e9_5_2_3: Element = {
  id: "9.5.2.3", level: 4, parent: E9_5_2,
  pcf_id: 10860,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PayRun, words: "each amount taken out of a person's pay" }, {
    holds: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    source: proposed([{ record: TaxRegistration }, { record: BenefitEnrollment }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Payment }, TEMPLATE_DRAFT),
    correct: proposed({ record: PayDeduction }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long pay details are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PayRun, type: "stored", place: "inside" },
    { record: PayDeduction, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
