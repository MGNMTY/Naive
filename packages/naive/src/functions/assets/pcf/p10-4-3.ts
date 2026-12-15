// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e10_4_3: Element = {
  id: "10.4.3", level: 3, parent: "10.4",
  apqc: { pcf_id: 10953, name: "Perform sale or trade", definition: "Performing the sale of assets. Achieve and complete the sale process. Deliver the end product to the customers." },
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.69), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.4.4","kind":"input"},{"to":"9.2.2","kind":"input"},{"to":"9.2.3","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"9.2.4","kind":"input"},{"to":"12.3.1","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"9.3.3","kind":"input"},{"to":"9.11.7","kind":"input"},{"to":"9.7.2","kind":"input"},{"to":"13.1.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
