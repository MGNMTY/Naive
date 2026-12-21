// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E4_1_1, E4_2, E4_2_1, E4_2_2, E4_2_3, E4_2_5 } from "./handles.ts";
import { E11_1_2, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10280, name: "Manage suppliers"
// APQC PCF 8.0, element 10280, definition: "Collecting and analyzing new information in order to track and rate suppliers through a supplier information management system."
export const e4_2_5: Element = {
  id: "4.2.5", level: 3, parent: E4_2,
  pcf_id: 10280,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.26), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("a-supplier-information-management-system", "role", "a phrase of APQC's definition, not a role", "a supplier information management system"),"place":"inside"}, DEFINITION_CUE, 1, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("track", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E4_2_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E4_2_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E12_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10299, name: "Monitor/Manage supplier information"
// APQC PCF 8.0, element 10299, definition: "Examining procurement and vendor performance. Report delivery timing and the quality of the materials procured through different vendors."
export const e4_2_5_1: Element = {
  id: "4.2.5.1", level: 4, parent: E4_2_5,
  pcf_id: 10299,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("informate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("different-vendors", "record-type", "a phrase of APQC's definition, not a record type", "different vendors"), "place":"inside"}], DEFINITION_CUE, 0.72, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10300, name: "Prepare/Analyze procurement and supplier performance"
// APQC PCF 8.0, element 10300, definition: "Assisting the production and inventory processes through the information and reports created. Use the information and metrics of the procurement and vendor performance to enhance or improve the production process."
export const e4_2_5_2: Element = {
  id: "4.2.5.2", level: 4, parent: E4_2_5,
  pcf_id: 10300,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance or improve the production process", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10301, name: "Support inventory and production processes"
// APQC PCF 8.0, element 10301, definition: "Support inventory and production processes by analyzing impact of procurement decisions and collaborating to constantly improve. (For example, perhaps minimum order requirements could be negotiated to be lower, to reduce excessive inventory and make production more flexible.)"
export const e4_2_5_3: Element = {
  id: "4.2.5.3", level: 4, parent: E4_2_5,
  pcf_id: 10301,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10302, name: "Monitor quality of product delivered"
// APQC PCF 8.0, element 10302, definition: "Track the performance of the suppliers on product quality. Use this information to further improve sourcing and supplier performance."
export const e4_2_5_4: Element = {
  id: "4.2.5.4", level: 4, parent: E4_2_5,
  pcf_id: 10302,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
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
