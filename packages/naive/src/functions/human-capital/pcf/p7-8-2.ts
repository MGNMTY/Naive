// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5_3, E7_7_1, E7_7_7, E7_7_8, E7_8 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_8_3, E13_8_5, E13_8_6, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E1_3_1 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SurveyScoreComputation } from "../../metamodel/owed-computations.ts";
import { ConsentControl } from "../../metamodel/owed-controls.ts";
import { EmployeeCommunication, EmployeeSurvey, EmployeeSurveyResponse, SurveyScore } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { EmployeeSurveyDue, RetentionIndicatorCrossedLine } from "../../metamodel/owed-triggers.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 16944, name: "Conduct employee engagement surveys"
// APQC PCF 8.0, element 16944, definition: "Questioning employees to ascertain overall workplace satisfaction."
export const e7_8_2: Element = {
  id: "7.8.2", level: 3, parent: E7_8,
  pcf_id: 16944,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: EmployeeSurvey, type: "stored", place: "inside" },
    { record: EmployeeSurveyResponse, type: "stored", place: "inside" },
    { record: SurveyScore, type: "computed", place: "inside", by: SurveyScoreComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmployeeCommunication, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsentControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: EmployeeSurveyDue },
    { kind: "event", ref: RetentionIndicatorCrossedLine },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E7_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
