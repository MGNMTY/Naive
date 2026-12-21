// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_7_3, E13_8_6, E13_8_10, E13_9, E13_9_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 21587, name: "Monitor and manage EHS program"
// APQC PCF 8.0, element 21587, definition: "Managing the performance, costs and benefits of EHS. Measure and report the performance of EHS. Implement plans for emergency response and pollution prevention. Train and educate employees. Provide EHS support."
export const e13_9_3: Element = {
  id: "13.9.3", level: 3, parent: E13_9,
  pcf_id: 21587,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_9,"kind":"input"},{"to":E4_3_2,"kind":"control"},{"to":E11_4_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11193, name: "Manage EHS costs and benefits"
// APQC PCF 8.0, element 11193, definition: "Administering the costs and benefits of EHS management program. Evaluate program costs to ensure that the benefits of the program always outweigh its costs."
export const e13_9_3_1: Element = {
  id: "13.9.3.1", level: 4, parent: E13_9_3,
  pcf_id: 11193,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the benefits of the program always outweigh its costs", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11194, name: "Measure and report EHS performance"
// APQC PCF 8.0, element 11194, definition: "Using performance techniques and indicators. Utilize number of audits or inspections performed, safety committee meetings, the number and types of findings and observations, timely preventive maintenance tasks performed, etc."
export const e13_9_3_2: Element = {
  id: "13.9.3.2", level: 4, parent: E13_9_3,
  pcf_id: 11194,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("performance-techniques", "role", "a phrase of APQC's definition, not a role", "performance techniques"),"place":"inside"}, DEFINITION_CUE, 0.97, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11196, name: "Implement emergency response program"
// APQC PCF 8.0, element 11196, definition: "Implementing a program for organizing, coordinating, and directing available resources to respond to the event. Conduct a risk assessment to identify potential emergency scenarios in order to create a program that ensures that resources are on hand--or quickly available--in case of emergencies."
export const e13_9_3_3: Element = {
  id: "13.9.3.3", level: 4, parent: E13_9_3,
  pcf_id: 11196,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to respond to the event", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11197, name: "Implement pollution prevention program"
// APQC PCF 8.0, element 11197, definition: "Implementing a program that reduces or eliminates the creation of pollutants through increased efficiency in the use of raw materials, energy, water, or other resources. Implement a program to inspect facilities that store, manufacture, or use hazardous, toxic, or polluting materials."
export const e13_9_3_4: Element = {
  id: "13.9.3.4", level: 4, parent: E13_9_3,
  pcf_id: 11197,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11182, name: "Train and educate functional employees"
// APQC PCF 8.0, element 11182, definition: "Conducting programs such as on-the-job training sessions, group training workshops, and online training."
export const e13_9_3_5: Element = {
  id: "13.9.3.5", level: 4, parent: E13_9_3,
  pcf_id: 11182,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("train", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11195, name: "Provide EHS support"
// APQC PCF 8.0, element 11195, definition: "Supporting employees in light of the organization's environmental, health, and safety policies and standards. Provide medical insurance, maternity leave, environmental education, training over safety, etc."
export const e13_9_3_6: Element = {
  id: "13.9.3.6", level: 4, parent: E13_9_3,
  pcf_id: 11195,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
