// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_2, E1_3_1, E1_3_4 } from "../../strategy/pcf/handles.ts";
import { E5_1_2, E5_2_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E8_2_2 } from "../../it/pcf/handles.ts";
import { E9_1_2, E9_4_1 } from "../../finance/pcf/handles.ts";
import { E13_4_1, E13_8 } from "./handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21460, name: "Scope analytics project"
// APQC PCF 8.0, element 21460, definition: "Determining the size and scale of the project based upon the collected information and analytics."
export const e13_8_2: Element = {
  id: "13.8.2", level: 3, parent: E13_8,
  pcf_id: 21460,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("scope", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("the-collected-information", "record-type", "a phrase of APQC's definition, not a record type", "the collected information"), "place":"inside"}], DEFINITION_CUE, 0.99, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_4_1,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_2_2,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
