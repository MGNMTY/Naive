// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_6 } from "../../strategy/pcf/handles.ts";
import { E8_2_5, E8_4_4 } from "../../it/pcf/handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_1_4, E13_4_1, E13_5_4, E13_6_5, E13_6_6, E13_8, E13_8_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20963, name: "Report on analysis"
// APQC PCF 8.0, element 20963, definition: "Summarizing and documenting the results of data analysis. Create graphs and visualizations to illustrate numerical findings to make them more accessible to readers."
export const e13_8_10: Element = {
  id: "13.8.10", level: 3, parent: E13_8,
  pcf_id: 20963,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make them more accessible to readers", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_6_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_6,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_5_4,"kind":"input"},{"to":E8_4_4,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E8_2_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
