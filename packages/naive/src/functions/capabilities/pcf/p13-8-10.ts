// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_8_10: Element = {
  id: "13.8.10", level: 3, parent: "13.8",
  apqc: { pcf_id: 20963, name: "Report on analysis", definition: "Summarizing and documenting the results of data analysis. Create graphs and visualizations to illustrate numerical findings to make them more accessible to readers." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make them more accessible to readers", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.6.5","kind":"input"},{"to":"13.6.6","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"1.3.6","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.5.4","kind":"input"},{"to":"8.4.4","kind":"input"},{"to":"13.1.4","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"1.2.8","kind":"input"},{"to":"8.2.5","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
