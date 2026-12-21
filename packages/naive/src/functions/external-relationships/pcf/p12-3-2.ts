// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3_1, E8_3_2, E8_3_3, E8_6_2 } from "../../it/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E11_1_2, E11_3_1, E11_3_3, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E12_3 } from "./handles.ts";
import { E13_1_5, E13_3_3, E13_4_1, E13_4_2, E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11043, name: "Report audit findings"
// APQC PCF 8.0, element 11043, definition: "Reporting audit findings to management. Practice an internal audit with criteria for confirming a problem, a description of the situation, and the root cause of the problem. Make recommendations that resolve the issue."
export const e12_3_2: Element = {
  id: "12.3.2", level: 3, parent: E12_3,
  pcf_id: 11043,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_3_2,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_3_3,"kind":"input"},{"to":E13_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
