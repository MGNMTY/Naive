// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_4_5 } from "../../supply-chain/pcf/handles.ts";
import { E5_3, E5_3_3, E5_4_2, E5_4_3 } from "./handles.ts";
import { E6_2_1, E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E7_5_2 } from "../../human-capital/pcf/handles.ts";
import { E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21636, name: "Perform service delivery system startup"
// APQC PCF 8.0, element 21636, definition: "Establishing and activating the service delivery system, including preparing resources, processes, and controls required to begin delivering services."
export const e5_3_2: Element = {
  id: "5.3.2", level: 3, parent: E5_3,
  pcf_id: 21636,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to begin delivering services", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E6_2_2,"kind":"mechanism"},{"to":E4_4_5,"kind":"mechanism"},{"to":E5_4_3,"kind":"mechanism"},{"to":E13_6_6,"kind":"mechanism"},{"to":E3_5_7,"kind":"mechanism"},{"to":E6_2_1,"kind":"mechanism"},{"to":E7_5_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
