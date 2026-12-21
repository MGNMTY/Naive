// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_1 } from "../../strategy/pcf/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5_3, E7_7_1, E7_7_7, E7_7_8, E7_8 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_8_3, E13_8_5, E13_8_6, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 16944, name: "Conduct employee engagement surveys"
// APQC PCF 8.0, element 16944, definition: "Questioning employees to ascertain overall workplace satisfaction."
export const e7_8_2: Element = {
  id: "7.8.2", level: 3, parent: E7_8,
  pcf_id: 16944,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E7_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
