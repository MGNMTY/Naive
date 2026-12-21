// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1_5, E1_2_5, E1_2_7, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5_3, E7_7, E7_7_1, E7_7_8 } from "./handles.ts";
import { E9_1_2 } from "../../finance/pcf/handles.ts";
import { E13_1_5, E13_4_1, E13_7_1, E13_7_3, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21447, name: "Implement workforce analytics"
// APQC PCF 8.0, element 21447, definition: "Transform, develop, and communicate workforce data into analytics in support of organizational requirements."
export const e7_7_8: Element = {
  id: "7.7.8", level: 3, parent: E7_7,
  pcf_id: 21447,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E1_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_5_3,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 21448, name: "Transform workforce analysis data"
// APQC PCF 8.0, element 21448, definition: "Logically and statistically validate collected or purchased data in support of analytics needs"
export const e7_7_8_1: Element = {
  id: "7.7.8.1", level: 4, parent: E7_7_8,
  pcf_id: 21448,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("transform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21449, name: "Develop insights into workforce analytics outcomes"
// APQC PCF 8.0, element 21449, definition: "Synthesize insights from workforce analytics data"
export const e7_7_8_2: Element = {
  id: "7.7.8.2", level: 4, parent: E7_7_8,
  pcf_id: 21449,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("workforce-analytics-data", "record-type", "a phrase of APQC's definition, not a record type", "workforce analytics data"), "place":"inside"}], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21450, name: "Communicate workforce analysis outcomes"
// APQC PCF 8.0, element 21450, definition: "Summarize, package, and distribute results of workforce analysis."
export const e7_7_8_3: Element = {
  id: "7.7.8.3", level: 4, parent: E7_7_8,
  pcf_id: 21450,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
