// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_2_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E12_5 } from "./handles.ts";
import { E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11070, name: "Issue press releases"
// APQC PCF 8.0, element 11070, definition: "Issuing press releases to carefully selected media in distribution channels such as the web, newspapers, and social media."
export const e12_5_5: Element = {
  id: "12.5.5", level: 3, parent: E12_5,
  pcf_id: 11070,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("issue", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_6,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
