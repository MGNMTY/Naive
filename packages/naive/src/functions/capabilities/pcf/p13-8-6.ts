// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { E3_1_2, E3_3_3, E3_4_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E11_3_1, E11_4_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_4_1, E13_8, E13_8_2, E13_8_8, E13_8_10 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20962, name: "Analyze data"
// APQC PCF 8.0, element 20962, definition: "Conducting data analysis. Choose statistical algorithms that best reveal patterns and trends in the data. Compare with hypotheses and time series forecasts. Determine error rates and significant outliers."
export const e13_8_6: Element = {
  id: "13.8.6", level: 3, parent: E13_8,
  pcf_id: 20962,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_8_8,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
