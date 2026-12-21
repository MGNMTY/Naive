// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1, E9_3_1, E9_7_1, E9_7_2, E9_7_3, E9_7_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21694, name: "Develop and manage financial resources strategy"
// APQC PCF 8.0, element 21694, definition: "Ensuring the effective allocation, utilization, and sustainability of financial assets. Activities include analyzing internal and external financial drivers; identifying long- term funding needs; evaluating investment, capital, and liquidity requirements; and defining guiding financial principles that support enterprise objectives."
export const e9_1_1: Element = {
  id: "9.1.1", level: 3, parent: E9_1,
  pcf_id: 21694,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_7_2,"kind":"control"},{"to":E9_7_1,"kind":"control"},{"to":E9_7_3,"kind":"control"},{"to":E9_3_1,"kind":"control"},{"to":E9_7_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
