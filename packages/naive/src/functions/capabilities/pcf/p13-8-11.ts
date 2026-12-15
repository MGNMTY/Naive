// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_8_11: Element = {
  id: "13.8.11", level: 3, parent: "13.8",
  apqc: { pcf_id: 20964, name: "Identify remedial actions", definition: "Determining the steps that need to be taken to correct the shortcomings." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to be taken to correct the shortcomings", DEFINITION_CUE, 0.9, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"11.3.1","kind":"input"},{"to":"11.3.6","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
