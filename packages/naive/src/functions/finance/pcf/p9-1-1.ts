// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_1_1: Element = {
  id: "9.1.1", level: 3, parent: "9.1",
  apqc: { pcf_id: 21694, name: "Develop and manage financial resources strategy", definition: "Ensuring the effective allocation, utilization, and sustainability of financial assets. Activities include analyzing internal and external financial drivers; identifying long- term funding needs; evaluating investment, capital, and liquidity requirements; and defining guiding financial principles that support enterprise objectives." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.7.2","kind":"control"},{"to":"9.7.1","kind":"control"},{"to":"9.7.3","kind":"control"},{"to":"9.3.1","kind":"control"},{"to":"9.7.4","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
