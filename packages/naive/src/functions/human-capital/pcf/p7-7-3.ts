// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7, E7_1_1, E7_1_2, E7_5_2, E7_5_4, E7_6_1, E7_7, E7_7_1, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E9_5_2, E9_5_3 } from "../../finance/pcf/handles.ts";
import { E8_3_8 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { NoPersonalDataBeyondWhatTheWorkNeedsControl } from "../../metamodel/owed-controls.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { HireSigned, IntakeFinished, PersonSeatChanged, RetentionDatePassed } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10524, name: "Manage and maintain employee data"
// APQC PCF 8.0, element 10524, definition: "Capturing and updating employee information and data and information on the employees."
export const e7_7_3: Element = {
  id: "7.7.3", level: 3, parent: E7_7,
  pcf_id: 10524,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: People, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: NoPersonalDataBeyondWhatTheWorkNeedsControl, source: E7 }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: HireSigned },
    { kind: "event", ref: PersonSeatChanged },
    { kind: "schedule", ref: RetentionDatePassed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E7_5_4,"kind":"input"},{"to":E9_5_3,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E7_5_2,"kind":"input"},{"to":E7_6_1,"kind":"input"},{"to":E8_3_8,"kind":"input"},{"to":E9_5_2,"kind":"input"},{"to":E7_7_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
