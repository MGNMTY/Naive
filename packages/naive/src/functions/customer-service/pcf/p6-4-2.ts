// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_3, E1_2_7 } from "../../strategy/pcf/handles.ts";
import { E6_2_5, E6_4 } from "./handles.ts";
import { E8_3_1, E8_3_2, E8_3_4 } from "../../it/pcf/handles.ts";
import { E11_1_2, E11_3_1, E11_3_6, E11_4_1, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_4_1, E13_8_10, E13_8_11, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20112, name: "Assess the likelihood and consequences of occurrence of any hazards"
// APQC PCF 8.0, element 20112, definition: "Performing risk analysis. Identify all dangers, evaluate how probable they are, and what kinds of negative results or adverse side effect they carry."
export const e6_4_2: Element = {
  id: "6.4.2", level: 3, parent: E6_4,
  pcf_id: 20112,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E8_3_2,"kind":"input"},{"to":E8_3_4,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E6_2_5,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_9_3,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
