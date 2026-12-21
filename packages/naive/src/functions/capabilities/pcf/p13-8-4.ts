// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_7, E1_2_8 } from "../../strategy/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E3_1_1, E3_1_2, E3_2_5, E3_2_7, E3_4_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E7_2_5, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E9_3_4 } from "../../finance/pcf/handles.ts";
import { E13_7_3, E13_8, E13_8_3, E13_8_5, E13_8_6 } from "./handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20961, name: "Collect data"
// APQC PCF 8.0, element 20961, definition: "Gathering and harvesting structured and unstructured data from disparate sources. Clean and pre-process data. Remove duplicates. Convert to a uniform format to make records comparable."
export const e13_8_4: Element = {
  id: "13.8.4", level: 3, parent: E13_8,
  pcf_id: 20961,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("disparate-sources", "record-type", "a phrase of APQC's definition, not a record type", "disparate sources"), "place":"inside"}], DEFINITION_CUE, 0.99, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make records comparable", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E3_1_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E7_2_5,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E3_2_7,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
