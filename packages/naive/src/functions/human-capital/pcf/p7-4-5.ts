// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1_1, E1_1_4, E1_2_2, E1_2_3 } from "../../strategy/pcf/handles.ts";
import { E7_4 } from "./handles.ts";
import { E8_3_1 } from "../../it/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E11_1_1, E11_1_2, E11_1_3, E11_2_1, E11_2_2, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E12_2_1 } from "../../external-relationships/pcf/handles.ts";
import { E13_9_2 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21437, name: "Monitor legal and regulatory environment"
// APQC PCF 8.0, element 21437, definition: "Awareness of the employee legislature that is in place for the organization. The regulatory environment could include areas, regions, countries, or technologies (around AI, for example)."
export const e7_4_5: Element = {
  id: "7.4.5", level: 3, parent: E7_4,
  pcf_id: 21437,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E11_2_1,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_1_1,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_9_2,"kind":"input"},{"to":E1_1_4,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
