// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_7_3, E13_8, E13_8_3, E13_8_5, E13_8_6 } from "./handles.ts";
import { E9_3_4 } from "../../finance/pcf/handles.ts";
import { E7_2_5, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E3_1_1, E3_1_2, E3_2_5, E3_2_7, E3_4_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E1_2_7, E1_2_8 } from "../../strategy/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AnalysisDataSetComputation } from "../../metamodel/owed-computations.ts";
import { ConsentLimitsControl } from "../../metamodel/owed-controls.ts";
import { AnalysisDataSet } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { AnalyticsScopeSet } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20961, name: "Collect data"
// APQC PCF 8.0, element 20961, definition: "Gathering and harvesting structured and unstructured data from disparate sources. Clean and pre-process data. Remove duplicates. Convert to a uniform format to make records comparable."
export const e13_8_4: Element = {
  id: "13.8.4", level: 3, parent: E13_8,
  pcf_id: 20961,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AnalysisDataSet, type: "computed", place: "inside", by: AnalysisDataSetComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Connection, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsentLimitsControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticsScopeSet }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to make records comparable", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E3_1_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E7_2_5,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E3_2_7,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
