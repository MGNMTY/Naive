// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_2, E9_3_4, E9_5, E9_5_3 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E7_7_1 } from "../../human-capital/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PayrollTaxPlanDecision } from "../../metamodel/owed-decisions.ts";
import { PayrollTaxFormsDocument } from "../../metamodel/owed-documents.ts";
import { FileRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { FilingDateNear, PayRunPaid } from "../../metamodel/owed-triggers.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10755, name: "Manage and process payroll taxes"
// APQC PCF 8.0, element 10755, definition: "Deducting and paying taxes from employees' salaries."
export const e9_5_3: Element = {
  id: "9.5.3", level: 3, parent: E9_5,
  pcf_id: 10755,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E7_7_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 14075, name: "Develop tax plan"
// APQC PCF 8.0, element 14075, definition: "Devising a method to minimize payroll tax liability by means of allowances, deductions, exclusions or exemptions."
export const e9_5_3_1: Element = {
  id: "9.5.3.1", level: 4, parent: E9_5_3,
  pcf_id: 14075,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayrollTaxPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14076, name: "Manage tax plan"
// APQC PCF 8.0, element 14076, definition: "Overseeing maintaining the reduction of payroll taxes [14075]."
export const e9_5_3_2: Element = {
  id: "9.5.3.2", level: 4, parent: E9_5_3,
  pcf_id: 14076,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayrollTaxPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PayrollTaxPlanDecision, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10866, name: "Calculate and pay applicable payroll taxes"
// APQC PCF 8.0, element 10866, definition: "Paying tax according to appropriate deductions made from salaries. Calculate and pay the tax liabilities according to the salaries and tax regulations of employees with the help of certified chartered accountants."
export const e9_5_3_3: Element = {
  id: "9.5.3.3", level: 4, parent: E9_5_3,
  pcf_id: 10866,
  verb: { generic: hole("not derived yet"), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10867, name: "Produce and distribute employee annual tax statements"
// APQC PCF 8.0, element 10867, definition: "Providing tax deductions statements created by certified chartered accountants to every employee for their reference or refunds."
export const e9_5_3_4: Element = {
  id: "9.5.3.4", level: 4, parent: E9_5_3,
  pcf_id: 10867,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayrollTaxFormsDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 10868, name: "File regulatory payroll tax forms"
// APQC PCF 8.0, element 10868, definition: "Filling taxes and highlighting different sources of income and expenditures made."
export const e9_5_3_5: Element = {
  id: "9.5.3.5", level: 4, parent: E9_5_3,
  pcf_id: 10868,
  verb: { generic: hole("not derived yet"), content: proposed("file", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
