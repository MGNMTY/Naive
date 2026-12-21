// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_2_5, E3_3_5, E3_5, E3_5_2, E3_5_4 } from "./handles.ts";
import { E9_1_5, E9_2_3, E9_2_4, E9_3_2, E9_3_4, E9_10_2, E9_11_7 } from "../../finance/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E13_1_4, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21429, name: "Perform digital sales"
// APQC PCF 8.0, element 21429, definition: "Execution of sales in an online environment."
export const e3_5_8: Element = {
  id: "3.5.8", level: 3, parent: E3_5,
  pcf_id: 21429,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E3_5_4,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E9_10_2,"kind":"input"},{"to":E9_11_7,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E3_5_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
