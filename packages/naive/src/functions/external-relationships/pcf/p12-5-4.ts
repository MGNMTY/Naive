// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E12_5, E12_5_2, E12_5_5 } from "./handles.ts";
import { E13_6_5, E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11069, name: "Create press releases"
// APQC PCF 8.0, element 11069, definition: "Developing press releases to communicate developments and generate interest in the organization."
export const e12_5_4: Element = {
  id: "12.5.4", level: 3, parent: E12_5,
  pcf_id: 11069,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to communicate developments and generate interest in the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E12_5_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E12_5_2,"kind":"input"},{"to":E13_6_7,"kind":"input"},{"to":E13_6_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
