// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_1_3, E9_5, E9_5_1, E9_5_2 } from "./handles.ts";
import { E13_1_4, E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E7_1_2, E7_5_4, E7_7_1, E7_7_4, E7_7_5, E7_7_7, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { LeaveAndUtilizationComputation } from "../../metamodel/owed-computations.ts";
import { TimePolicyControl } from "../../metamodel/owed-controls.ts";
import { LeaveAndUtilization, TimeEntry } from "../../metamodel/owed-records.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { PayPeriodEnded, TimeLogged } from "../../metamodel/owed-triggers.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 10753, name: "Report time"
// APQC PCF 8.0, element 10753, definition: "Recording the reporting time of employees on-site. Track working days, salary calculations, holidays taken, number of hours spend in the office, billing hours, etc."
export const e9_5_1: Element = {
  id: "9.5.1", level: 3, parent: E9_5,
  pcf_id: 10753,
  verb: { generic: hole("not derived yet"), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: TimeEntry, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: TimePolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PayPeriodEnded },
    { kind: "event", ref: TimeLogged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_5_4,"kind":"input"},{"to":E7_7_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E9_5_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E7_7_5,"kind":"input"},{"to":E9_1_3,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10853, name: "Establish policies and procedures"
// APQC PCF 8.0, element 10853, definition: "Developing policies and procedures for the HR function to calculate compensation."
export const e9_5_1_1: Element = {
  id: "9.5.1.1", level: 4, parent: E9_5_1,
  pcf_id: 10853,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10854, name: "Collect and record employee time worked"
// APQC PCF 8.0, element 10854, definition: "Tracking billing hours of each employee on daily basis."
export const e9_5_1_2: Element = {
  id: "9.5.1.2", level: 4, parent: E9_5_1,
  pcf_id: 10854,
  verb: { generic: hole("not derived yet"), content: proposed("work", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TimeEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10855, name: "Analyze and report paid and unpaid leave"
// APQC PCF 8.0, element 10855, definition: "Tracking leaves allowed and taken by employees."
export const e9_5_1_3: Element = {
  id: "9.5.1.3", level: 4, parent: E9_5_1,
  pcf_id: 10855,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.61), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10856, name: "Monitor regular, overtime, and other hours"
// APQC PCF 8.0, element 10856, definition: "Observing the number of hours worked by an employees on daily basis. Track the number of hours worked by an employee, as well as the number of hours worked beyond normal working hour's according to company standards."
export const e9_5_1_4: Element = {
  id: "9.5.1.4", level: 4, parent: E9_5_1,
  pcf_id: 10856,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TimeEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TimePolicyControl, source: E9_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10857, name: "Analyze and report employee utilization"
// APQC PCF 8.0, element 10857, definition: "Monitoring the number of productive hours for employees."
export const e9_5_1_5: Element = {
  id: "9.5.1.5", level: 4, parent: E9_5_1,
  pcf_id: 10857,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LeaveAndUtilization, type: "computed", place: "inside", by: LeaveAndUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TimeEntry, place: "inside" },
    { record: People, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
