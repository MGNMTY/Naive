// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E3_5_2, E3_5_4 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E6_1, E6_2_1, E6_2_2, E6_2_3 } from "./handles.ts";
import { E8_1_6, E8_7_3, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10383, name: "Establish target service level for each customer segment"
// APQC PCF 8.0, element 10383, definition: "Determining and implementing levels for customer services. Benchmark certain customer service practices, and base customer level services on those benchmarks. Create a service level agreement, which is an agreement designed to create a common understanding about services, priorities, and responsibilities."
export const e6_1_5: Element = {
  id: "6.1.5", level: 3, parent: E6_1,
  pcf_id: 10383,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create a common understanding about services , priorities , and responsibilities", DEFINITION_CUE, 0.96),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E6_2_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
