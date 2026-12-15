// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_4_5: Element = {
  id: "7.4.5", level: 3, parent: "7.4",
  apqc: { pcf_id: 21437, name: "Monitor legal and regulatory environment", definition: "Awareness of the employee legislature that is in place for the organization. The regulatory environment could include areas, regions, countries, or technologies (around AI, for example)." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"11.2.1","kind":"input"},{"to":"8.3.1","kind":"input"},{"to":"11.1.1","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"1.1.1","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"11.1.3","kind":"input"},{"to":"11.3.6","kind":"input"},{"to":"13.9.2","kind":"input"},{"to":"1.1.4","kind":"input"},{"to":"9.8.1","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"12.2.1","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
