// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_3, E1_2_7 } from "../../strategy/pcf/handles.ts";
import { E3_1_2 } from "../../marketing-and-sales/pcf/handles.ts";
import { E9_11, E9_11_8 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 14092, name: "Classify products"
// APQC PCF 8.0, element 14092, definition: "Systematically categorizing products/services for their suitability to international trade. Create classes and categories for demarcating the types of products suitable for international trade. Study requisite national and international standards and the adherence of the organization's portfolio of offerings to these."
export const e9_11_3: Element = {
  id: "9.11.3", level: 3, parent: E9_11,
  pcf_id: 14092,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("classify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E9_11_8,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
