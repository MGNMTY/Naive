// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e12_1_2: Element = {
  id: "12.1.2", level: 3, parent: "12.1",
  apqc: { pcf_id: 11036, name: "Plan, build, and manage analyst relations", definition: "Creating and maintaining long-term relations with analysts. Involve analysts in strategy and product decisions in order to elicit valuable information." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("elicit valuable information", DEFINITION_CUE, 0.9, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"2.2.3","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"2.1.1","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
