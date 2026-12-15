// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_3_5: Element = {
  id: "11.3.5", level: 3, parent: "11.3",
  apqc: { pcf_id: 11205, name: "Investigate damage cause", definition: "Studying the causes of damage, which could be environmental, physical, social, etc. at country level in order to institute better policies and regulations." },
  verb: { generic: hole("not derived yet"), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"11.3.6","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"11.4.1","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"12.2.1","kind":"input"},{"to":"11.2.1","kind":"input"},{"to":"13.8.2","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.8.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
