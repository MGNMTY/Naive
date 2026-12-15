// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_8_6: Element = {
  id: "13.8.6", level: 3, parent: "13.8",
  apqc: { pcf_id: 20962, name: "Analyze data", definition: "Conducting data analysis. Choose statistical algorithms that best reveal patterns and trends in the data. Compare with hypotheses and time series forecasts. Determine error rates and significant outliers." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.10","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"1.2.8","kind":"input"},{"to":"3.1.2","kind":"input"},{"to":"3.3.3","kind":"input"},{"to":"3.4.1","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"11.4.1","kind":"input"},{"to":"13.8.2","kind":"input"},{"to":"13.8.8","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"1.3.3","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
