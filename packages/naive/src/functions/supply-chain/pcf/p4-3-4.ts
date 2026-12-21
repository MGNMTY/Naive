// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E4_3, E4_3_4 } from "./handles.ts";
import { E6_3_2, E6_4_3, E6_4_4 } from "../../customer-service/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_3_3, E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10370, name: "Maintain production records and manage lot traceability"
// APQC PCF 8.0, element 10370, definition: "Perpetuating the production records by systematically documenting and using it to ensure the effective management of lots. Determine the lot numbering system and its use. (The lot number enables tracking of the constituent parts, as well as labor and equipment records involved in the manufacturing of a product. It enables manufacturers and to perform quality control checks, calculate expiration dates, and issue corrections of their production output.)"
export const e4_3_4: Element = {
  id: "4.3.4", level: 3, parent: E4_3,
  pcf_id: 10370,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the effective management of lots", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E6_3_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E6_4_3,"kind":"input"},{"to":E6_4_4,"kind":"input"},{"to":E13_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10376, name: "Determine lot numbering system"
// APQC PCF 8.0, element 10376, definition: "Allotting an identification number to a particular quantity or lot of material manufactured. Assign lot numbers on the basis of specific production units, material similarity, etc. Place lot numbers on the outside of packaging."
export const e4_3_4_1: Element = {
  id: "4.3.4.1", level: 4, parent: E4_3_4,
  pcf_id: 10376,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10377, name: "Determine lot use"
// APQC PCF 8.0, element 10377, definition: "Identifying the use of production lots. Define where, how, and when to use a specific production lot."
export const e4_3_4_2: Element = {
  id: "4.3.4.2", level: 4, parent: E4_3_4,
  pcf_id: 10377,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
