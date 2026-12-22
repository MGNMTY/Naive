// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5, E7_5_2, E7_7_1 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BenefitReconciliationComputation } from "../../metamodel/owed-computations.ts";
import { BenefitEnrollment, BenefitReconciliation, CompensationPlan } from "../../metamodel/owed-records.ts";
import { PayBenefitsRequest } from "../../metamodel/owed-requests.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { EnrollmentWindowOpened, LifeEventHappened, PersonJoined } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10495, name: "Manage and administer benefits"
// APQC PCF 8.0, element 10495, definition: "Managing and ensuring benefits enrollment by the employees. Process any benefit claims made by the employees. Balance the estimated amount and entitled amount of benefits."
export const e7_5_2: Element = {
  id: "7.5.2", level: 3, parent: E7_5,
  pcf_id: 10495,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: BenefitEnrollment, type: "stored", place: "inside" },
    { record: BenefitReconciliation, type: "computed", place: "inside", by: BenefitReconciliationComputation },
    { record: PayBenefitsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: LifeEventHappened },
    { kind: "schedule", ref: EnrollmentWindowOpened },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10504, name: "Deliver employee benefits program"
// APQC PCF 8.0, element 10504, definition: "Implementing the programs that specify employee benefits, other than salary provided, such as those concerning medical care, death, and disability."
export const e7_5_2_1: Element = {
  id: "7.5.2.1", level: 4, parent: E7_5_2,
  pcf_id: 10504,
  verb: { generic: hole("not derived yet"), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PayBenefitsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: BenefitEnrollment, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10505, name: "Administer benefit enrollment"
// APQC PCF 8.0, element 10505, definition: "Handling the employee enrollment for obtaining benefits. Manage employee enrollment and eligibility, including work and life status/event changes. Encourage employees to enroll for benefits."
export const e7_5_2_2: Element = {
  id: "7.5.2.2", level: 4, parent: E7_5_2,
  pcf_id: 10505,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("enroll", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BenefitEnrollment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enroll for benefits", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10506, name: "Process benefits claims"
// APQC PCF 8.0, element 10506, definition: "Processing any formal requests or demands made by the employees claiming that they have earned some benefits. Includes escalation to management."
export const e7_5_2_3: Element = {
  id: "7.5.2.3", level: 4, parent: E7_5_2,
  pcf_id: 10506,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("claim", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("claims stay with the provider, so the design makes nothing here"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: BenefitEnrollment, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10507, name: "Perform benefit reconciliation"
// APQC PCF 8.0, element 10507, definition: "Carrying out reconciliation of benefits delivered to employees. Compare the estimated benefit requirement made by the employee and the actual amount of benefits the employee is entitled to receive."
export const e7_5_2_4: Element = {
  id: "7.5.2.4", level: 4, parent: E7_5_2,
  pcf_id: 10507,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BenefitReconciliation, type: "computed", place: "inside", by: BenefitReconciliationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BenefitEnrollment, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
