// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E2_3 } from "./handles.ts";
import { E6_2_4, E6_4_1, E6_4_3, E6_4_6 } from "../../customer-service/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20092, name: "Develop recall strategy"
// APQC PCF 8.0, element 20092, definition: "Establishing procedures to handle recalls of defective products."
export const e2_3_5: Element = {
  id: "2.3.5", level: 3, parent: E2_3,
  pcf_id: 20092,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to handle recalls of defective products", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E6_4_1,"kind":"control"},{"to":E6_4_3,"kind":"control"},{"to":E6_2_4,"kind":"control"},{"to":E6_4_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
