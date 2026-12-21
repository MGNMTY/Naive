// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_5, E1_4, E1_4_1, E1_4_2 } from "./handles.ts";
import { E2_1_1, E2_1_4, E2_3_3 } from "../../products/pcf/handles.ts";
import { E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_2, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E8_7_3, E8_7_6 } from "../../it/pcf/handles.ts";
import { E9_1_4 } from "../../finance/pcf/handles.ts";
import { E13_2_1, E13_6_3, E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20955, name: "Establish business model governance"
// APQC PCF 8.0, element 20955, definition: "Creating and implementing a strategy, responsibilities and control mechanisms for managing business models that are timely, efficient and cost-effective."
export const e1_4_3: Element = {
  id: "1.4.3", level: 3, parent: E1_4,
  pcf_id: 20955,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_4_1,"kind":"control"},{"to":E1_4_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E2_1_1,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_1_4,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E13_6_3,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E1_3_5,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
