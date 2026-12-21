// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E11_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11222, name: "Perform continuous business operations planning"
// APQC PCF 8.0, element 11222, definition: "Developing plans to ensure continuous business operations."
export const e11_4_2: Element = {
  id: "11.4.2", level: 3, parent: E11_4,
  pcf_id: 11222,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure continuous business operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E10_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
