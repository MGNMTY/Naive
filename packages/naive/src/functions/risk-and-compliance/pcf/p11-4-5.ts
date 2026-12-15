// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_4_5: Element = {
  id: "11.4.5", level: 3, parent: "11.4",
  apqc: { pcf_id: 16471, name: "Share knowledge of specific risks across other parts of the organization", definition: "Sharing information about risks and resilience strategies of business operations across the organization so that prospective risks can be avoided." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("share", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.7","kind":"input"},{"to":"8.3.1","kind":"input"},{"to":"8.3.2","kind":"input"},{"to":"8.3.4","kind":"input"},{"to":"9.8.1","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"11.4.1","kind":"input"},{"to":"11.4.2","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"8.3.7","kind":"input"},{"to":"11.1.3","kind":"input"},{"to":"11.3.1","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
