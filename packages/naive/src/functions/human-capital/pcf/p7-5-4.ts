// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5, E7_5_4, E7_7_1, E7_7_7, E7_7_8 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_3_2, E9_3_4, E9_5_3 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PayDueComputation = owed("pay-due", "computation", "a computation with no module yet");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const PayDue = owed("pay-due", "record-type", "a derived record type with no module yet");
const PayRunRequest = owed("pay-run", "request", "a request kind with no module yet", "pay run");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PayPeriodEnded = owed("pay-period-ended", "trigger", "a schedule with no module yet", "a pay period ends");

// APQC PCF 8.0, element 10497, name: "Administer payroll"
// APQC PCF 8.0, element 10497, definition: "Managing the sum of all financial records of salaries for an employee, including wages, bonuses, and deductions. Use a payroll management system to deal with the financial aspects of employees' salaries, allowances, deductions, gross pay, net pay, etc. Generate pay slips for a specific period."
// Ours, printed from the slots below, name: "Prepare each transaction for people's pay"
// Ours, printed from the slots below, definition: "Prepare each transaction for people's pay, so that the money for people's pay moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the employment contract record. How much is stated by pay due, which process 7.5.4 computes. What entitles it is stated by the employment contract record and the timesheet record. When it is due, and when it moved, is stated by the pay run record. It is approved only by the decision rights record. Where it is booked is stated by the pay run record. It starts when a pay period ends. It reads the employment contract, timesheet, people, pay run and obligation records. It is held to the decision rights record. The founder performs it. It raises a request to pay run. It computes pay due."
export const e7_5_4: Element = {
  id: "7.5.4", level: 3, parent: E7_5,
  pcf_id: 10497,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: PayDueComputation, words: "people's pay" }, {
    parties: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    amount: proposed({ computed: PayDueComputation, from: E7_5_4 }, TEMPLATE_DRAFT),
    reason: proposed([{ record: EmploymentContract }, { record: Timesheet }], TEMPLATE_DRAFT),
    date: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: PayRun }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PayDue, type: "computed", place: "inside", by: PayDueComputation },
    { record: PayRunRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: EmploymentContract, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: People, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PayPeriodEnded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_7_8,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E9_5_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
