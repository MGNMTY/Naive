// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_3_6, E3_5_2 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_1, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E6_1, E6_2_1, E6_2_2, E6_2_3, E6_3_2, E6_3_4 } from "./handles.ts";
import { E8_1_6, E8_7_3 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10382, name: "Define customer service policies and procedures"
// APQC PCF 8.0, element 10382, definition: "Develop policies and procedures for delivering customer service, including handling customer complaints, resolving issues, and maintaining customer records."
export const e6_1_4: Element = {
  id: "6.1.4", level: 3, parent: E6_1,
  pcf_id: 10382,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E3_3_6,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_1,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E6_3_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
