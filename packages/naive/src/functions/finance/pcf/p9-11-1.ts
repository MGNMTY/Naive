// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E6_4_2 } from "../../customer-service/pcf/handles.ts";
import { E9_11 } from "./handles.ts";
import { E11_1_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 14090, name: "Screen sanctioned party list"
// APQC PCF 8.0, element 14090, definition: "Evaluating the approved list of parties for engaging in international trade in order to ensure the safety of the organization's business transactions. Examine agents that have been granted legal rights to engage in global trade and their credentials."
export const e9_11_1: Element = {
  id: "9.11.1", level: 3, parent: E9_11,
  pcf_id: 14090,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("sanction", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the safety of the organization 's business transactions", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E6_4_2,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
