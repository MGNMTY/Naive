// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_3, E1_2_7, E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { E2_1_1 } from "../../products/pcf/handles.ts";
import { E9_1_1, E9_1_2, E9_7_1, E9_7_4, E9_7_5, E9_10, E9_10_3 } from "./handles.ts";
import { E11_1_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_2_1, E13_4_1, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10767, name: "Monitor international rates"
// APQC PCF 8.0, element 10767, definition: "Forecasting and monitoring changes in foreign currency value or interest rates around the world that play an important role in the organization."
export const e9_10_1: Element = {
  id: "9.10.1", level: 3, parent: E9_10,
  pcf_id: 10767,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.47), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_1_1,"kind":"input"},{"to":E9_7_4,"kind":"input"},{"to":E9_7_5,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_7_1,"kind":"input"},{"to":E9_10_3,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
