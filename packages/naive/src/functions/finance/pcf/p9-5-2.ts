// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_3_2, E9_3_2_8, E9_3_4, E9_5, E9_5_2, E9_5_3 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E7_7_1, E7_7_7, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, CompensationTemplate, InformationTemplate, LedgerAccountTemplate, RequestTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const BenefitEnrollment = owed("benefit-enrollment", "record-type", "the function views name it; its schema is not built");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmployeeCase = owed("employee-case", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const TimeEntry = owed("time-entry", "record-type", "the function views name it; its schema is not built");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PayPeriodEnded = owed("pay-period-ended", "trigger", "a schedule with no module yet", "a pay period ends");
const PayrollQuestionAsked = owed("payroll-question-asked", "trigger", "a request with no module yet", "an employee asks a question about their pay");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10754, name: "Manage pay"
// APQC PCF 8.0, element 10754, definition: "Managing the total payments made in employees payroll, including bonuses and compensation."
// Ours, printed from the slots below, name: "Pay the compensation for work done in each pay period"
// Ours, printed from the slots below, definition: "Pay the compensation for work done in each pay period, so that people are paid fairly and on time for work done in each pay period, in a way the business can afford. Who receives it is stated by the pay run record and the people record. What is given, and how much, is stated by the pay run record. What earns it is stated by the time entry record. The rule that sets it is stated by the employment contract record and the compensation plan record. When it is given is stated by the pay run record. It is approved only by the decision rights record and the delegation record. It starts when a pay period ends. It reads the time entry, people, tax registration, money account and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run, payment and journal entry records."
export const e9_5_2: Element = {
  id: "9.5.2", level: 3, parent: E9_5,
  pcf_id: 10754,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("pay", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: PayRun, words: "work done in each pay period" }, {
    who: proposed([{ record: PayRun }, { record: People }], TEMPLATE_DRAFT),
    what: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    for: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
    rule: proposed([{ record: EmploymentContract }, { record: CompensationPlan }], TEMPLATE_DRAFT),
    when: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PayRun, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PayPeriodEnded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E9_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10858, name: "Enter employee time worked into payroll system"
// APQC PCF 8.0, element 10858, definition: "Tracking the number of hours worked for the payroll system. Register the number of hours worked by an employee into the payroll system for the purpose of calculating salaries or wages."
// Ours, printed from the slots below, name: "Enter the information about hours to be paid"
// Ours, printed from the slots below, definition: "Enter the information about hours to be paid, so that anyone who may see it can rely on what is on record about hours to be paid. What it says is stated by the pay run record. Where it comes from is stated by the time entry record. What it is used for is stated by the pay run record. That it is right is shown by the timesheet record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long pay details are kept. It starts when a pay period ends. It reads the time entry, people and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_1: Element = {
  id: "9.5.2.1", level: 4, parent: E9_5_2,
  pcf_id: 10858,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.43), content: proposed("enter", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: PayRun, words: "hours to be paid" }, {
    holds: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    source: proposed({ record: TimeEntry }, TEMPLATE_DRAFT),
    used_for: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    correct: proposed({ record: Timesheet }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long pay details are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10859, name: "Maintain and administer employee earnings information"
// APQC PCF 8.0, element 10859, definition: "Tracking and oversee salary breakups of employees. This process requires the organization to manage and update information pertaining to the structure of every employee's salary. This would involve the updating any changes to the salary structures of the employees, in a central repository which can be accessed by pertinent departments."
// Ours, printed from the slots below, name: "Keep the information about each person's salary and other earnings"
// Ours, printed from the slots below, definition: "Keep the information about each person's salary and other earnings, so that anyone who may see it can rely on what is on record about each person's salary and other earnings. What it says is stated by the pay run record. Where it comes from is stated by the employment contract record, the compensation plan record and the time entry record. What it is used for is stated by the payment record. That it is right is shown by the employment contract record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long pay details are kept. It starts when a pay period ends. It reads the people and time entry records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_2: Element = {
  id: "9.5.2.2", level: 4, parent: E9_5_2,
  pcf_id: 10859,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PayRun, words: "each person's salary and other earnings" }, {
    holds: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    source: proposed([{ record: EmploymentContract }, { record: CompensationPlan }, { record: TimeEntry }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Payment }, TEMPLATE_DRAFT),
    correct: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long pay details are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TimeEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10860, name: "Maintain and administer applicable deductions"
// APQC PCF 8.0, element 10860, definition: "Processing salary deductions for tax purposes. Keep and manage the details of every employee's salary deductions based on their expenses and investments during the year."
// Ours, printed from the slots below, name: "Keep the information about each amount taken out of a person's pay"
// Ours, printed from the slots below, definition: "Keep the information about each amount taken out of a person's pay, so that anyone who may see it can rely on what is on record about each amount taken out of a person's pay. What it says is stated by the pay run record. Where it comes from is stated by the tax registration record and the benefit enrollment record. What it is used for is stated by the payment record. That it is right is shown by nothing, because no record holds the evidence behind each amount taken out. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long pay details are kept. It starts when a pay period ends. It reads the pay run, people and tax registration records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_3: Element = {
  id: "9.5.2.3", level: 4, parent: E9_5_2,
  pcf_id: 10860,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PayRun, words: "each amount taken out of a person's pay" }, {
    holds: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    source: proposed([{ record: TaxRegistration }, { record: BenefitEnrollment }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Payment }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record holds the evidence behind each amount taken out" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long pay details are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 10861, name: "Monitor changes in tax status of employees"
// APQC PCF 8.0, element 10861, definition: "Tracking changes in the salary structure of employees for tax deductions."
// Ours, printed from the slots below, name: "Apply each change to the tax held back from a person's pay"
// Ours, printed from the slots below, definition: "Apply each change to the tax held back from a person's pay, so that the tax held back from a person's pay is altered on purpose, and what depended on the old way still works. What is altered is stated by the pay run record. Why it is made is stated by nothing, because no record holds a person's tax status or why it changed. Whom and what it touches is stated by the pay run record and the people record. What could go wrong is stated by nothing, because no record says what could go wrong when a tax status changes. How it is undone is stated by nothing, because no record says how a wrong tax status is put right. It is approved only by the decision rights record. That it took hold is shown by the pay run record. It starts when a pay period ends. It reads the pay run, people and tax registration records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_4: Element = {
  id: "9.5.2.4", level: 4, parent: E9_5_2,
  pcf_id: 10861,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("apply", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: PayRun, words: "the tax held back from a person's pay" }, {
    from_to: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    reason: proposed({ none: "no record holds a person's tax status or why it changed" }, TEMPLATE_DRAFT),
    touches: proposed([{ record: PayRun }, { record: People }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a tax status changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a wrong tax status is put right" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: PayRun }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 10862, name: "Process and distribute payments"
// APQC PCF 8.0, element 10862, definition: "Processing and distributing salaries to all employees. Execute the payroll management function through the dispensation of employee salaries. Leverage a centralized database of all payroll expenses."
// Ours, printed from the slots below, name: "Send each transaction for each person's pay for the period"
// Ours, printed from the slots below, definition: "Send each transaction for each person's pay for the period, so that the money for each person's pay for the period moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the pay run record and the payment record. How much is stated by the pay run record. What entitles it is stated by the pay run record. When it is due, and when it moved, is stated by the pay run record and the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when the pay run record is written. It reads the pay run, money account and connection records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_5_2_5: Element = {
  id: "9.5.2.5", level: 4, parent: E9_5_2,
  pcf_id: 10862,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "each person's pay for the period" }, {
    parties: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    reason: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    date: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_5_2 },
    { ref: Delegation, source: E9_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10863, name: "Process and distribute manual checks"
// APQC PCF 8.0, element 10863, definition: "Handling incorrect/omitted salary payments."
// Ours, printed from the slots below, name: "Make by hand each transaction for pay that was missed or wrong"
// Ours, printed from the slots below, definition: "Make by hand each transaction for pay that was missed or wrong, so that the money for pay that was missed or wrong moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record and the people record. How much is stated by the payment record. What entitles it is stated by the pay run record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when the pay run record is written. It reads the pay run, people and money account records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_5_2_6: Element = {
  id: "9.5.2.6", level: 4, parent: E9_5_2,
  pcf_id: 10863,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("make by hand", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "pay that was missed or wrong" }, {
    parties: proposed([{ record: Payment }, { record: People }], TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_5_2 },
    { ref: Delegation, source: E9_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10864, name: "Process period-end adjustments"
// APQC PCF 8.0, element 10864, definition: "Adjusting salary deductions for tax purposes at the end of the year."
// Ours, printed from the slots below, name: "Adjust the accounts for pay at the end of a period"
// Ours, printed from the slots below, definition: "Adjust the accounts for pay at the end of a period, so that what came in and went out for pay at the end of a period can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the pay run record and the payment record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when a period ends. It reads the pay run, time entry and payment records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the journal entry and pay run records."
export const e9_5_2_7: Element = {
  id: "9.5.2.7", level: 4, parent: E9_5_2,
  pcf_id: 10864,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: PayRun, words: "pay at the end of a period" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: PayRun, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: TimeEntry, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10865, name: "Respond to employee payroll inquiries"
// APQC PCF 8.0, element 10865, definition: "Addressing salary-related queries raised by employees."
// Ours, printed from the slots below, name: "Answer each request for an explanation or a correction of someone's own pay"
// Ours, printed from the slots below, definition: "Answer each request for an explanation or a correction of someone's own pay, so that whoever asks for an explanation or a correction of someone's own pay gets a fair answer in time. Who asks is stated by the employee case record. What is asked is stated by the employee case record. What entitles them to it is stated by the employment contract record and the pay run record. Who may answer it is stated by the activity assignments record and the element owners record. By when it is answered is stated by nothing, because no record gives a question about pay a date to be answered by. The answer, and why, is stated by the employee case record and the pay run record. It starts when an employee asks a question about their pay. It reads the pay run, time entry and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the pay run record."
export const e9_5_2_8: Element = {
  id: "9.5.2.8", level: 4, parent: E9_5_2,
  pcf_id: 10865,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: EmployeeCase, words: "an explanation or a correction of someone's own pay" }, {
    asker: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: EmploymentContract }, { record: PayRun }], TEMPLATE_DRAFT),
    answered_by: proposed([{ record: ActivityAssignments }, { record: ElementOwners }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives a question about pay a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: EmployeeCase }, { record: PayRun }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: PayrollQuestionAsked }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
