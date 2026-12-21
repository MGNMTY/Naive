// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { E5_1, E5_1_1, E5_3_2, E5_4_2 } from "./handles.ts";
import { E6_2_1 } from "../../customer-service/pcf/handles.ts";
import { E8_5_5, E8_6_1, E8_6_2, E8_6_4, E8_6_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 20027, name: "Establish service delivery governance"
// APQC PCF 8.0, element 20027, definition: "Establishing service delivery governance through a system that manages performance, development, and direction. Allow for customer feedback on delivery satisfaction."
export const e5_1_1: Element = {
  id: "5.1.1", level: 3, parent: E5_1,
  pcf_id: 20027,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("a-system-that-manages-performance", "role", "a phrase of APQC's definition, not a role", "a system that manages performance"),"place":"inside"}, DEFINITION_CUE, 0.93, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20028, name: "Set up and maintain service delivery governance and management system"
// APQC PCF 8.0, element 20028, definition: "Providing a system for which to manage customer needs and a structure for which to facilitate service delivery to fulfill those needs."
export const e5_1_1_1: Element = {
  id: "5.1.1.1", level: 4, parent: E5_1_1,
  pcf_id: 20028,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("set", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20029, name: "Manage service delivery performance"
// APQC PCF 8.0, element 20029, definition: "Conducting and implementing performance measures to ensure successful delivery of service to the customer."
export const e5_1_1_2: Element = {
  id: "5.1.1.2", level: 4, parent: E5_1_1,
  pcf_id: 20029,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure successful delivery of service to the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20030, name: "Manage service delivery development and direction"
// APQC PCF 8.0, element 20030, definition: "Providing guidance of resources to ensure that the development and direction of service delivery is in line with customer needs."
export const e5_1_1_3: Element = {
  id: "5.1.1.3", level: 4, parent: E5_1_1,
  pcf_id: 20030,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the development", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20031, name: "Solicit feedback from customer on service delivery satisfaction"
// APQC PCF 8.0, element 20031, definition: "Engaging the customer post delivery to gauge the effectiveness of services rendered in order to improve on key delivery functions going forward."
export const e5_1_1_4: Element = {
  id: "5.1.1.4", level: 4, parent: E5_1_1,
  pcf_id: 20031,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.37), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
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
