// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_2_3, E9_6_1, E9_6_2, E9_8, E9_8_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ControlEffectivenessComputation } from "../../metamodel/owed-computations.ts";
import { ControlEffectiveness } from "../../metamodel/owed-records.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { ControlExceptionFound, ControlTestDue } from "../../metamodel/owed-triggers.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 21574, name: "Operate controls and monitor compliance with internal controls policies and procedures"
// APQC PCF 8.0, element 21574, definition: "Performing planning, management, operations, and monitoring of internal control mechanism policies and procedures in order to manage internal controls."
export const e9_8_2: Element = {
  id: "9.8.2", level: 3, parent: E9_8,
  pcf_id: 21574,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ControlTest, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ControlEffectiveness, type: "computed", place: "inside", by: ControlEffectivenessComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Policy, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ControlTestDue },
    { kind: "event", ref: ControlExceptionFound },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("manage internal controls", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E9_6_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10918, name: "Monitor control effectiveness"
// APQC PCF 8.0, element 10918, definition: "Overseeing the activities for internal controls. Observe the effectiveness of policies, procedures, techniques, and mechanisms actions taken to minimize risk."
export const e9_8_2_1: Element = {
  id: "9.8.2.1", level: 4, parent: E9_8_2,
  pcf_id: 10918,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ControlTest, type: "stored", place: "inside" },
    { record: ControlEffectiveness, type: "computed", place: "inside", by: ControlEffectivenessComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Policy, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10919, name: "Remediate control deficiencies"
// APQC PCF 8.0, element 10919, definition: "Taking corrective measures for policies, procedures, techniques, and mechanisms actions taken to minimize risk. (Conduct in accordance with Monitor control effectiveness [10918] in order to determine and rectify the control deficiencies.)"
export const e9_8_2_2: Element = {
  id: "9.8.2.2", level: 4, parent: E9_8_2,
  pcf_id: 10919,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("remediate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: ControlEffectiveness, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to minimize risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
