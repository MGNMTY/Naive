// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_2, E5_2_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20050, name: "Create and manage resource plan"
// APQC PCF 8.0, element 20050, definition: "Identifying the need for and creating a resource plan. Understand resource demand and align with capacity, skills, and capabilities. Enlist suppliers and partners to supplement needed skills and capabilities. Monitor and manage capabilities and skills with an eye on critical resources and supplier capacity."
export const e5_2_2: Element = {
  id: "5.2.2", level: 3, parent: E5_2,
  pcf_id: 20050,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20051, name: "Define and manage skills taxonomy"
// APQC PCF 8.0, element 20051, definition: "Analyzing the skills needed to perform services to be delivered. Classify and organize these skills requirements."
export const e5_2_2_1: Element = {
  id: "5.2.2.1", level: 4, parent: E5_2_2,
  pcf_id: 20051,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20052, name: "Create resource plan"
// APQC PCF 8.0, element 20052, definition: "Creating a plan to ensure that all resources are available to carry out services required for the customer. This can include physical resources and personnel."
export const e5_2_2_2: Element = {
  id: "5.2.2.2", level: 4, parent: E5_2_2,
  pcf_id: 20052,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that all resources are available to carry out services required for the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20053, name: "Match resource demand with capacity, skills, and capabilities"
// APQC PCF 8.0, element 20053, definition: "Matching demand with skills and capability. Enlisting suppliers and partners to help with demand when needed."
export const e5_2_2_3: Element = {
  id: "5.2.2.3", level: 4, parent: E5_2_2,
  pcf_id: 20053,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.58), content: proposed("match", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20054, name: "Collaborate with suppliers and partners to supplement skills and capabilities"
// APQC PCF 8.0, element 20054, definition: "Understanding organizational need to enlist suppliers to provide resources for gaps in skills and capabilities. Identify where additional skills are needed and collaborate with third parties to fill those demands."
export const e5_2_2_4: Element = {
  id: "5.2.2.4", level: 4, parent: E5_2_2,
  pcf_id: 20054,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to supplement skills and capabilities", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20055, name: "Identify critical resources and supplier capacity"
// APQC PCF 8.0, element 20055, definition: "Realizing critical resources required to perform and carry out customer needs. Engage with suppliers to fulfill those needs, if necessary. Identify supplier threshold for performing those needs."
export const e5_2_2_5: Element = {
  id: "5.2.2.5", level: 4, parent: E5_2_2,
  pcf_id: 20055,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to perform and carry out customer needs", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20056, name: "Monitor and manage resource capacity and availability"
// APQC PCF 8.0, element 20056, definition: "Directing and managing workforce needs. Ensure that resources are at full capacity. Monitor that all resources are able to skilled in their respective rolls. Make sure that necessary resources are available to provide the needed services."
export const e5_2_2_6: Element = {
  id: "5.2.2.6", level: 4, parent: E5_2_2,
  pcf_id: 20056,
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
  arrows: hole("not derived yet"),
};
