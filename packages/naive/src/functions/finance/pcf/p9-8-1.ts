// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E3_5_4, E3_5_6, E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_2_3, E4_2_4, E4_3_2, E4_3_4, E4_4_3 } from "../../supply-chain/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E7_2_1 } from "../../human-capital/pcf/handles.ts";
import { E9_8, E9_8_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10762, name: "Establish internal controls, policies, and procedures"
// APQC PCF 8.0, element 10762, definition: "Forming rules and regulations to ensure the achievement of effectiveness, proficiency of operations, and reliability of financial reporting."
export const e9_8_1: Element = {
  id: "9.8.1", level: 3, parent: E9_8,
  pcf_id: 10762,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the achievement of effectiveness", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E1_3_5,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_2_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E4_3_4,"kind":"control"},{"to":E4_4_3,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E7_2_1,"kind":"control"}], PAIRWISE_ARROWS, 1),
};

// APQC PCF 8.0, element 10914, name: "Establish board of directors and audit committee"
// APQC PCF 8.0, element 10914, definition: "Establishing board of directors and auditing committee in order to assign roles and responsibilities for internal controls."
export const e9_8_1_1: Element = {
  id: "9.8.1.1", level: 4, parent: E9_8_1,
  pcf_id: 10914,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("assign roles", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10915, name: "Define and communicate code of ethics"
// APQC PCF 8.0, element 10915, definition: "Outlining and communicating a code of ethics act responsibly."
export const e9_8_1_2: Element = {
  id: "9.8.1.2", level: 4, parent: E9_8_1,
  pcf_id: 10915,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10916, name: "Assign roles and responsibility for internal controls"
// APQC PCF 8.0, element 10916, definition: "Defining roles, responsibilities, and accountabilities for effectiveness and proficiency of operations and reliability of financial reporting."
export const e9_8_1_3: Element = {
  id: "9.8.1.3", level: 4, parent: E9_8_1,
  pcf_id: 10916,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11250, name: "Define business process objectives and risks"
// APQC PCF 8.0, element 11250, definition: "Outlining the objectives and risks associated with a process. Delineate process goals. Determine the risks attached to it. Determine what the process is meant to accomplish, potential issues, a timeline of potential risks, the scope and potential impact of risks, etc."
export const e9_8_1_4: Element = {
  id: "9.8.1.4", level: 4, parent: E9_8_1,
  pcf_id: 11250,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11251, name: "Define entity/unit risk tolerances"
// APQC PCF 8.0, element 11251, definition: "Outlining the risk tolerance levels of individual units, as well as the organization as a whole. Determine the specific maximum risk to take in quantitative terms for each relevant risk subcategory, including strategic, operational, financial, and compliance risks."
export const e9_8_1_5: Element = {
  id: "9.8.1.5", level: 4, parent: E9_8_1,
  pcf_id: 11251,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("tolerance", NAME_PARSE, null, ["grounded"]) },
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
