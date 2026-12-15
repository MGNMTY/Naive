// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_9_3: Element = {
  id: "13.9.3", level: 3, parent: "13.9",
  apqc: { pcf_id: 21587, name: "Monitor and manage EHS program", definition: "Managing the performance, costs and benefits of EHS. Measure and report the performance of EHS. Implement plans for emergency response and pollution prevention. Train and educate employees. Provide EHS support." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"10.4.9","kind":"input"},{"to":"4.3.2","kind":"control"},{"to":"11.4.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"13.7.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e13_9_3_1: Element = {
  id: "13.9.3.1", level: 4, parent: "13.9.3",
  apqc: { pcf_id: 11193, name: "Manage EHS costs and benefits", definition: "Administering the costs and benefits of EHS management program. Evaluate program costs to ensure that the benefits of the program always outweigh its costs." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the benefits of the program always outweigh its costs", DEFINITION_CUE, 0.93, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_9_3_2: Element = {
  id: "13.9.3.2", level: 4, parent: "13.9.3",
  apqc: { pcf_id: 11194, name: "Measure and report EHS performance", definition: "Using performance techniques and indicators. Utilize number of audits or inspections performed, safety committee meetings, the number and types of findings and observations, timely preventive maintenance tasks performed, etc." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"performance techniques"}, DEFINITION_CUE, 0.97, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_9_3_3: Element = {
  id: "13.9.3.3", level: 4, parent: "13.9.3",
  apqc: { pcf_id: 11196, name: "Implement emergency response program", definition: "Implementing a program for organizing, coordinating, and directing available resources to respond to the event. Conduct a risk assessment to identify potential emergency scenarios in order to create a program that ensures that resources are on hand--or quickly available--in case of emergencies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to respond to the event", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_9_3_4: Element = {
  id: "13.9.3.4", level: 4, parent: "13.9.3",
  apqc: { pcf_id: 11197, name: "Implement pollution prevention program", definition: "Implementing a program that reduces or eliminates the creation of pollutants through increased efficiency in the use of raw materials, energy, water, or other resources. Implement a program to inspect facilities that store, manufacture, or use hazardous, toxic, or polluting materials." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_9_3_5: Element = {
  id: "13.9.3.5", level: 4, parent: "13.9.3",
  apqc: { pcf_id: 11182, name: "Train and educate functional employees", definition: "Conducting programs such as on-the-job training sessions, group training workshops, and online training." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("train", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_9_3_6: Element = {
  id: "13.9.3.6", level: 4, parent: "13.9.3",
  apqc: { pcf_id: 11195, name: "Provide EHS support", definition: "Supporting employees in light of the organization's environmental, health, and safety policies and standards. Provide medical insurance, maternity leave, environmental education, training over safety, etc." },
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
