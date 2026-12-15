// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e12_5_5: Element = {
  id: "12.5.5", level: 3, parent: "12.5",
  apqc: { pcf_id: 11070, name: "Issue press releases", definition: "Issuing press releases to carefully selected media in distribution channels such as the web, newspapers, and social media." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("issue", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.6.6","kind":"input"},{"to":"3.2.5","kind":"input"},{"to":"13.6.7","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
