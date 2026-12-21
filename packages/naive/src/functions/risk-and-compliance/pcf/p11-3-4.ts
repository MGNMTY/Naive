// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E10_4_7, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E11_2_1, E11_3, E11_3_6 } from "./handles.ts";
import { E12_4_8 } from "../../external-relationships/pcf/handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11204, name: "Investigate legal aspects"
// APQC PCF 8.0, element 11204, definition: "Examining regulatory and legislative frameworks. Obligate the organization to remediate any damages through compensations, fines, and any other remedial efforts necessitated to correct the situations. Analyze local environmental laws, binding international covenants, etc. in order to examine legal accuracy about the rules and procedures."
export const e11_3_4: Element = {
  id: "11.3.4", level: 3, parent: E11_3,
  pcf_id: 11204,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("examine legal accuracy about the rules", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E12_4_8,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E11_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
