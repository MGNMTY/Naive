// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { E2_2_2, E2_3_1 } from "../../products/pcf/handles.ts";
import { E3_3_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_2_2 } from "../../supply-chain/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E8_5_1, E8_5_2, E8_5_3, E8_6_2, E8_7_1 } from "../../it/pcf/handles.ts";
import { E11_4_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_8, E13_8_2 } from "./handles.ts";
import { owed } from "../../../records/record-type.ts";
import { NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21459, name: "Identify needs from stakeholders"
// APQC PCF 8.0, element 21459, definition: "Gathering information from stakeholders prior to conducting analytics."
export const e13_8_1: Element = {
  id: "13.8.1", level: 3, parent: E13_8,
  pcf_id: 21459,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("stakeholders", "record-type", "a phrase of APQC's definition, not a record type", "stakeholders"), "place":"inside"}], DEFINITION_CUE, 0.75, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E8_5_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_3_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_5_2,"kind":"input"},{"to":E8_5_3,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E11_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
