// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13_7_3, E13_8, E13_8_3, E13_8_6 } from "./handles.ts";
import { E6_4_2, E6_5_1, E6_5_2, E6_5_3 } from "../../customer-service/pcf/handles.ts";
import { E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E8_3_6 } from "../../it/pcf/handles.ts";
import { E3_1_1, E3_1_2, E3_2_5, E3_4_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E11_3_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_2 } from "../../strategy/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PreparedDataSetComputation } from "../../metamodel/owed-computations.ts";
import { AnalysisDataSet, PreparedDataSet } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { AnalysisDataSetCollected } from "../../metamodel/owed-triggers.ts";

// APQC PCF 8.0, element 21461, name: "Prepare data"
// APQC PCF 8.0, element 21461, definition: "Creation and validation of data in order to initiate the process of analysis."
export const e13_8_5: Element = {
  id: "13.8.5", level: 3, parent: E13_8,
  pcf_id: 21461,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PreparedDataSet, type: "computed", place: "inside", by: PreparedDataSetComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([{ record: AnalysisDataSet, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisDataSetCollected }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("initiate the process of analysis", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E3_1_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E6_4_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E8_3_6,"kind":"input"},{"to":E11_3_5,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E6_5_1,"kind":"input"},{"to":E6_5_2,"kind":"input"},{"to":E6_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
