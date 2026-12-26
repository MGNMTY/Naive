import { E9_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10866, name: "Calculate and pay applicable payroll taxes"
// APQC PCF 8.0, element 10866, definition: "Paying tax according to appropriate deductions made from salaries. Calculate and pay the tax liabilities according to the salaries and tax regulations of employees with the help of certified chartered accountants."
// Ours, printed from the slots below, name: "Work out and pay each transaction for payroll tax owed to each authority"
// Ours, printed from the slots below, definition: "Work out and pay each transaction for payroll tax owed to each authority, so that the money for payroll tax owed to each authority moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record and the tax registration record. How much is stated by the pay run record. What entitles it is stated by the tax registration record and the obligation record. When it is due, and when it moved, is stated by the obligation record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the decision record record is written. It reads the decision record, pay run, tax registration and obligation records. It is held to the obligation record. The founder performs it. It writes the payment record."
export const e9_5_3_3: Element = {
  id: "9.5.3.3", level: 4, parent: E9_5_3,
  pcf_id: 10866,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out and pay", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: TaxRegistration, words: "payroll tax owed to each authority" }, {
    parties: proposed([{ record: Payment }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    amount: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    reason: proposed([{ record: TaxRegistration }, { record: Obligation }], TEMPLATE_DRAFT),
    date: proposed([{ record: Obligation }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
