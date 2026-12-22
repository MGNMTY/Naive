// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5, E7_7_1, E7_7_7, E7_7_8 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_3_2, E9_3_4, E9_5_3 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PayDueComputation } from "../../metamodel/owed-computations.ts";
import { EmploymentContract, PayDue } from "../../metamodel/owed-records.ts";
import { PayRunRequest } from "../../metamodel/owed-requests.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { PayPeriodEnded } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10497, name: "Administer payroll"
// APQC PCF 8.0, element 10497, definition: "Managing the sum of all financial records of salaries for an employee, including wages, bonuses, and deductions. Use a payroll management system to deal with the financial aspects of employees' salaries, allowances, deductions, gross pay, net pay, etc. Generate pay slips for a specific period."
export const e7_5_4: Element = {
  id: "7.5.4", level: 3, parent: E7_5,
  pcf_id: 10497,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("administer", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_7_8,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E9_5_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
