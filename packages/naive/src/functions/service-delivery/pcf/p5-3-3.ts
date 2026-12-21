// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3 } from "./handles.ts";
import { E8_1_7, E8_2_5 } from "../../it/pcf/handles.ts";
import { E13_1_4, E13_1_5, E13_3_2, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21637, name: "Operate service delivery system"
// APQC PCF 8.0, element 21637, definition: "Executing day-to-day service delivery activities using the established service delivery system to meet service commitments, performance expectations, and customer needs."
export const e5_3_3: Element = {
  id: "5.3.3", level: 3, parent: E5_3,
  pcf_id: 21637,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet service commitments", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E8_1_7,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
