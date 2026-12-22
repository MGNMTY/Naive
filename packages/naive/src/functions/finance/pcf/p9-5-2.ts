// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_3_2, E9_3_4, E9_5, E9_5_2, E9_5_3 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E7_7_1, E7_7_7, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TimeEntry } from "../../metamodel/owed-records.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { PayPeriodEnded, PayrollQuestionAsked, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10754, name: "Manage pay"
// APQC PCF 8.0, element 10754, definition: "Managing the total payments made in employees payroll, including bonuses and compensation."
export const e9_5_2: Element = {
  id: "9.5.2", level: 3, parent: E9_5,
  pcf_id: 10754,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E9_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10858, name: "Enter employee time worked into payroll system"
// APQC PCF 8.0, element 10858, definition: "Tracking the number of hours worked for the payroll system. Register the number of hours worked by an employee into the payroll system for the purpose of calculating salaries or wages."
export const e9_5_2_1: Element = {
  id: "9.5.2.1", level: 4, parent: E9_5_2,
  pcf_id: 10858,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.43), content: proposed("enter", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10859, name: "Maintain and administer employee earnings information"
// APQC PCF 8.0, element 10859, definition: "Tracking and oversee salary breakups of employees. This process requires the organization to manage and update information pertaining to the structure of every employee's salary. This would involve the updating any changes to the salary structures of the employees, in a central repository which can be accessed by pertinent departments."
export const e9_5_2_2: Element = {
  id: "9.5.2.2", level: 4, parent: E9_5_2,
  pcf_id: 10859,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TimeEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10860, name: "Maintain and administer applicable deductions"
// APQC PCF 8.0, element 10860, definition: "Processing salary deductions for tax purposes. Keep and manage the details of every employee's salary deductions based on their expenses and investments during the year."
export const e9_5_2_3: Element = {
  id: "9.5.2.3", level: 4, parent: E9_5_2,
  pcf_id: 10860,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10861, name: "Monitor changes in tax status of employees"
// APQC PCF 8.0, element 10861, definition: "Tracking changes in the salary structure of employees for tax deductions."
export const e9_5_2_4: Element = {
  id: "9.5.2.4", level: 4, parent: E9_5_2,
  pcf_id: 10861,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10862, name: "Process and distribute payments"
// APQC PCF 8.0, element 10862, definition: "Processing and distributing salaries to all employees. Execute the payroll management function through the dispensation of employee salaries. Leverage a centralized database of all payroll expenses."
export const e9_5_2_5: Element = {
  id: "9.5.2.5", level: 4, parent: E9_5_2,
  pcf_id: 10862,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10863, name: "Process and distribute manual checks"
// APQC PCF 8.0, element 10863, definition: "Handling incorrect/omitted salary payments."
export const e9_5_2_6: Element = {
  id: "9.5.2.6", level: 4, parent: E9_5_2,
  pcf_id: 10863,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10864, name: "Process period-end adjustments"
// APQC PCF 8.0, element 10864, definition: "Adjusting salary deductions for tax purposes at the end of the year."
export const e9_5_2_7: Element = {
  id: "9.5.2.7", level: 4, parent: E9_5_2,
  pcf_id: 10864,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10865, name: "Respond to employee payroll inquiries"
// APQC PCF 8.0, element 10865, definition: "Addressing salary-related queries raised by employees."
export const e9_5_2_8: Element = {
  id: "9.5.2.8", level: 4, parent: E9_5_2,
  pcf_id: 10865,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayRun, place: "inside" },
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: PayrollQuestionAsked }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
