// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_1, E5_1_2, E5_3_2, E5_3_4, E5_4_2, E5_4_3 } from "./handles.ts";
import { E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E8_7_3, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E13_1_4 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20032, name: "Develop service delivery strategies"
// APQC PCF 8.0, element 20032, definition: "Constructing strategies that identify goals, policies, processes, and procedures in relation to service delivery. Review and validate strategies. Define the workplace layout and infrastructure."
export const e5_1_2: Element = {
  id: "5.1.2", level: 3, parent: E5_1,
  pcf_id: 20032,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E13_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20033, name: "Define service delivery goals"
// APQC PCF 8.0, element 20033, definition: "Aligning organization practices to meet the needs of the customer by creating service delivery goals."
export const e5_1_2_1: Element = {
  id: "5.1.2.1", level: 4, parent: E5_1_2,
  pcf_id: 20033,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the needs of the customer by creating service delivery goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20034, name: "Define labor policies"
// APQC PCF 8.0, element 20034, definition: "Outlining labor policies for resources and ensuring that those policies meet the needs of the organization, the customer, and government regulations."
export const e5_1_2_2: Element = {
  id: "5.1.2.2", level: 4, parent: E5_1_2,
  pcf_id: 20034,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20035, name: "Evaluate resource availability"
// APQC PCF 8.0, element 20035, definition: "Understanding the needs of the customer and providing the necessary resources to meet those requirements."
export const e5_1_2_3: Element = {
  id: "5.1.2.3", level: 4, parent: E5_1_2,
  pcf_id: 20035,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet those requirements", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20036, name: "Define service delivery network and supply constraints"
// APQC PCF 8.0, element 20036, definition: "Identifying and understanding the limitations imposed upon service delivery network and supply."
export const e5_1_2_4: Element = {
  id: "5.1.2.4", level: 4, parent: E5_1_2,
  pcf_id: 20036,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.37), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("service-delivery-network", "record-type", "a phrase of APQC's definition, not a record type", "service delivery network"), "place":"inside"}], DEFINITION_CUE, 0.7, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20037, name: "Define service delivery process"
// APQC PCF 8.0, element 20037, definition: "Defanging policies and procedures that focus on meeting the needs and expectations of the customer within the working parameters of the organization."
export const e5_1_2_5: Element = {
  id: "5.1.2.5", level: 4, parent: E5_1_2,
  pcf_id: 20037,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20038, name: "Review and validate service delivery procedures"
// APQC PCF 8.0, element 20038, definition: "Revisioning service delivery procedures that fall short of performance parameters. Realign procedures with specified expectations in order to provide successful service delivery."
export const e5_1_2_6: Element = {
  id: "5.1.2.6", level: 4, parent: E5_1_2,
  pcf_id: 20038,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20039, name: "Define service delivery workplace layout and infrastructure"
// APQC PCF 8.0, element 20039, definition: "Creating a workplace that best serves the needs of the organization and customer through strategic layout and infrastructure."
export const e5_1_2_7: Element = {
  id: "5.1.2.7", level: 4, parent: E5_1_2,
  pcf_id: 20039,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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
