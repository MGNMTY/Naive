// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5, E7_7_1, E7_7_7, E7_7_8 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_8_2, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E2_2_2, E2_2_3 } from "../../products/pcf/handles.ts";
import { E1_3_1 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SuggestionThemesComputation } from "../../metamodel/owed-computations.ts";
import { EmployeeSuggestion, EmployeeSurveyResponse, SuggestionThemes } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { EmployeeSuggestionArrived, EmployeeSurveyResponseArrived } from "../../metamodel/owed-triggers.ts";

// APQC PCF 8.0, element 10530, name: "Manage/Collect employee suggestions and perform employee research"
// APQC PCF 8.0, element 10530, definition: "Procuring and handling suggestions from employees, and performing research on employees. Manage and analyze the programs that help the organization to tap into employee ideas for improving the organization's processes and/or products. Use surveys, focus groups, and other data-gathering methods to find out the attitudes, opinions, and feelings of members of an organization."
export const e7_5_5: Element = {
  id: "7.5.5", level: 3, parent: E7_5,
  pcf_id: 10530,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SuggestionThemes, type: "computed", place: "inside", by: SuggestionThemesComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: EmployeeSuggestion, place: "inside" },
    { record: EmployeeSurveyResponse, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: EmployeeSuggestionArrived },
    { kind: "event", ref: EmployeeSurveyResponseArrived },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
