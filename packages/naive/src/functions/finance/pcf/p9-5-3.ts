// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_2, E9_3_4, E9_5, E9_5_3 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E7_7_1 } from "../../human-capital/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PlanTemplate, ReportTemplate, TaxTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PayrollTaxPlanDecision = owed("payroll-tax-plan", "decision", "a decision kind with no module yet", "payroll tax plan");
const PayrollTaxFormsDocument = owed("payroll-tax-forms", "document-kind", "a document kind with no module yet", "payroll tax forms");
const FileRequest = owed("file", "request", "a request kind with no module yet", "file a return or report");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FilingDateNear = owed("filing-date-near", "trigger", "a schedule with no module yet", "a filing date on an obligation nears");
const PayRunPaid = owed("pay-run-paid", "trigger", "an event with no module yet", "a pay run is paid");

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
    { record: PayrollTaxPlanDecision, type: "stored", place: "inside" },
    { record: PayrollTaxFormsDocument, type: "compiled", place: "inside" },
    { record: FileRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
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

// APQC PCF 8.0, element 14075, name: "Develop tax plan"
// APQC PCF 8.0, element 14075, definition: "Devising a method to minimize payroll tax liability by means of allowances, deductions, exclusions or exemptions."
// Ours, printed from the slots below, name: "Make the plan for lawful savings on payroll tax"
// Ours, printed from the slots below, definition: "Make the plan for lawful savings on payroll tax, so that those who work on lawful savings on payroll tax reach one result by a date, and each knows their part. The result it is meant to reach is stated by the payroll tax plan decision. The work that gets there is stated by the payroll tax plan decision. Who does each part is stated by the activity assignments record. By when each part is done is stated by the tax registration record and the obligation record. The money and hours it may use are stated by nothing, because no record says what the tax plan may cost. What it takes for granted is stated by the people record and the tax registration record. Whether it is on course is seen from the pay run record. It is approved only by the decision rights record. It starts when a pay run is paid or a filing date on an obligation nears. It reads the people, tax registration and obligation records. It is held to the obligation record. The founder performs it. It records the payroll tax plan decision."
export const e9_5_3_1: Element = {
  id: "9.5.3.1", level: 4, parent: E9_5_3,
  pcf_id: 14075,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TaxRegistration, words: "lawful savings on payroll tax" }, {
    result: proposed({ decision: PayrollTaxPlanDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: PayrollTaxPlanDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    dates: proposed([{ record: TaxRegistration }, { record: Obligation }], TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the tax plan may cost" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: People }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    progress: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayrollTaxPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14076, name: "Manage tax plan"
// APQC PCF 8.0, element 14076, definition: "Overseeing maintaining the reduction of payroll taxes [14075]."
// Ours, printed from the slots below, name: "Apply the plan for payroll tax in every pay run"
// Ours, printed from the slots below, definition: "Apply the plan for payroll tax in every pay run, so that those who work on payroll tax in every pay run reach one result by a date, and each knows their part. The result it is meant to reach is stated by the payroll tax plan decision. The work that gets there is stated by the payroll tax plan decision. Who does each part is stated by the activity assignments record. By when each part is done is stated by the pay run record and the obligation record. The money and hours it may use are stated by nothing, because no record says what the tax plan may cost. What it takes for granted is stated by the people record and the pay run record. Whether it is on course is seen from the pay run record. It is approved only by the decision rights record. It starts when a pay run is paid or a filing date on an obligation nears. It reads the payroll tax plan, pay run and people records. It is held to the obligation record. The finance agent performs it. It records the payroll tax plan decision."
export const e9_5_3_2: Element = {
  id: "9.5.3.2", level: 4, parent: E9_5_3,
  pcf_id: 14076,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("apply", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: PayRun, words: "payroll tax in every pay run" }, {
    result: proposed({ decision: PayrollTaxPlanDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: PayrollTaxPlanDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    dates: proposed([{ record: PayRun }, { record: Obligation }], TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the tax plan may cost" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: People }, { record: PayRun }], TEMPLATE_DRAFT),
    progress: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayrollTaxPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayrollTaxPlanDecision, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10866, name: "Calculate and pay applicable payroll taxes"
// APQC PCF 8.0, element 10866, definition: "Paying tax according to appropriate deductions made from salaries. Calculate and pay the tax liabilities according to the salaries and tax regulations of employees with the help of certified chartered accountants."
// Ours, printed from the slots below, name: "Work out and pay each transaction for payroll tax owed to each authority"
// Ours, printed from the slots below, definition: "Work out and pay each transaction for payroll tax owed to each authority, so that the money for payroll tax owed to each authority moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record and the tax registration record. How much is stated by the pay run record. What entitles it is stated by the tax registration record and the obligation record. When it is due, and when it moved, is stated by the obligation record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the payroll tax plan decision is taken. It reads the payroll tax plan, pay run, tax registration and obligation records. It is held to the obligation record. The founder performs it. It writes the payment record."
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
    { record: PayrollTaxPlanDecision, place: "inside" },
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

// APQC PCF 8.0, element 10867, name: "Produce and distribute employee annual tax statements"
// APQC PCF 8.0, element 10867, definition: "Providing tax deductions statements created by certified chartered accountants to every employee for their reference or refunds."
// Ours, printed from the slots below, name: "Prepare the report on each person's pay and tax for the year"
// Ours, printed from the slots below, definition: "Prepare the report on each person's pay and tax for the year, so that its readers know how each person's pay and tax for the year stands, and can trust the figures without asking again. Who reads it is stated by the people record. What they decide with it is stated by nothing, because each person uses it for a tax return of their own, which the business never sees. The period it covers is stated by the payroll tax forms record. What it says is stated by the payroll tax forms record. Its figures come from the pay run record and the tax registration record. When it is due is stated by the obligation record. Who stands behind it is stated by the element owners record. It starts when a pay run is paid or a filing date on an obligation nears. It reads the pay run, people and tax registration records. It is held to the obligation record. The finance agent performs it. It compiles payroll tax forms."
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
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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
