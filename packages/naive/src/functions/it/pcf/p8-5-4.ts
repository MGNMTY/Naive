// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_5, E8_5_4, E8_5_4_1, E8_6_5 } from "./handles.ts";
import { E13_3_2 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20808, name: "Execute IT service/solution creation and testing"
// APQC PCF 8.0, element 20808, definition: "Understanding customer requirements. Design the IT services and solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Test the IT services and solutions in advance. Confirm the customer experience post-sale."
export const e8_5_4: Element = {
  id: "8.5.4", level: 3, parent: E8_5,
  pcf_id: 20808,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("the-requirements", "record-type", "a phrase of APQC's definition, not a record type", "the requirements"), "place":"inside"}], DEFINITION_CUE, 0.83, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E8_6_5,"kind":"input"},{"to":E13_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20809, name: "Execute IT service/solution development lifecycle"
// APQC PCF 8.0, element 20809, definition: "Executing an information system, aiming to produce a high quality system that meets or exceeds customer expectations, reaches completion within time and cost estimates, and is inexpensive to maintain and cost-effective to enhance."
export const e8_5_4_1: Element = {
  id: "8.5.4.1", level: 4, parent: E8_5_4,
  pcf_id: 20809,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to produce a high quality system that meets or exceeds customer expectations", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20810, name: "Assess and validate IT service/solution requirements"
// APQC PCF 8.0, element 20810, definition: "Evaluating and validating the requirements and needs of IT service/solution."
export const e8_5_4_1_1: Element = {
  id: "8.5.4.1.1", level: 5, parent: E8_5_4_1,
  pcf_id: 20810,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20811, name: "Create service/solution design"
// APQC PCF 8.0, element 20811, definition: "Formulating a design for service/solution that helps an organization to meet its objectives. Develop a new framework for molding the service/solution processes into a coherent and structured form."
export const e8_5_4_1_2: Element = {
  id: "8.5.4.1.2", level: 5, parent: E8_5_4_1,
  pcf_id: 20811,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet its objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20812, name: "Build and test IT service/solution components"
// APQC PCF 8.0, element 20812, definition: "Building and testing new components required for the development of IT services and solutions."
export const e8_5_4_1_3: Element = {
  id: "8.5.4.1.3", level: 5, parent: E8_5_4_1,
  pcf_id: 20812,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("build", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20813, name: "Integrate IT components and services"
// APQC PCF 8.0, element 20813, definition: "Combining the newly built IT component along with IT services in order to gain optimum output."
export const e8_5_4_1_4: Element = {
  id: "8.5.4.1.4", level: 5, parent: E8_5_4_1,
  pcf_id: 20813,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("integrate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("gain optimum output", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20814, name: "Execute IT service/solution validation"
// APQC PCF 8.0, element 20814, definition: "Validating that the proposed IT service/solution is feasible and provides the needed services for the customer."
export const e8_5_4_1_5: Element = {
  id: "8.5.4.1.5", level: 5, parent: E8_5_4_1,
  pcf_id: 20814,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("validate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20815, name: "Bundle service/solution deployment packaging"
// APQC PCF 8.0, element 20815, definition: "Creating and implementing a strategy for the deployment of IT service/solution by defining all of the activities that make the IT function available for use. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."
export const e8_5_4_1_6: Element = {
  id: "8.5.4.1.6", level: 5, parent: E8_5_4_1,
  pcf_id: 20815,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("bundle", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20816, name: "Manage service/solution process exceptions"
// APQC PCF 8.0, element 20816, definition: "Identifying and resolving internal needs/inquiries for service/solution that cannot be resolved immediately. Research inquiries that require the need of exceptional solutions."
export const e8_5_4_1_7: Element = {
  id: "8.5.4.1.7", level: 5, parent: E8_5_4_1,
  pcf_id: 20816,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
