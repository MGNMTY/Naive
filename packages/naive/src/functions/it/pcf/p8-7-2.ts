// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E6_2_1, E6_2_2, E6_2_3, E6_5_1 } from "../../customer-service/pcf/handles.ts";
import { E8_5_5, E8_7, E8_7_2, E8_7_6, E8_7_8 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20873, name: "Define and develop service support strategy"
// APQC PCF 8.0, element 20873, definition: "Defining and creating a strategy for provision of support to users of IT services and solutions."
export const e8_7_2: Element = {
  id: "8.7.2", level: 3, parent: E8_7,
  pcf_id: 20873,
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
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E6_5_1,"kind":"control"},{"to":E8_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20874, name: "Assess business objectives and IT service support delivery"
// APQC PCF 8.0, element 20874, definition: "Assessing the goals of IT service support delivery and how it aligns to contribute to the overall business objectives."
export const e8_7_2_1: Element = {
  id: "8.7.2.1", level: 4, parent: E8_7_2,
  pcf_id: 20874,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to contribute to the overall business objectives", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20875, name: "Define IT service support portfolio"
// APQC PCF 8.0, element 20875, definition: "Defining different IT support services and solutions such as remote support and cloud support. Include planned IT initiatives and ongoing IT services (such as application support)."
export const e8_7_2_2: Element = {
  id: "8.7.2.2", level: 4, parent: E8_7_2,
  pcf_id: 20875,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20876, name: "Create and maintain IT support model"
// APQC PCF 8.0, element 20876, definition: "Design and maintaining an IT support model that defines the processes and procedures needed to support users of IT services and solutions."
export const e8_7_2_3: Element = {
  id: "8.7.2.3", level: 4, parent: E8_7_2,
  pcf_id: 20876,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20877, name: "Develop IT support service sourcing strategy"
// APQC PCF 8.0, element 20877, definition: "Developing a strategy for sourcing resources to support users of IT services and solutions. Establish sources that will make use of e-mail, live support software online, or a tool where users can log a call or incident in order to retrieve IT support."
export const e8_7_2_4: Element = {
  id: "8.7.2.4", level: 4, parent: E8_7_2,
  pcf_id: 20877,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20878, name: "Establish support service framework"
// APQC PCF 8.0, element 20878, definition: "Creating an agenda for the rules and regulations of support service that deal with providing support to users of IT services and solutions."
export const e8_7_2_5: Element = {
  id: "8.7.2.5", level: 4, parent: E8_7_2,
  pcf_id: 20878,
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
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20879, name: "Provide service support tools and technology"
// APQC PCF 8.0, element 20879, definition: "Providing the tools and techniques to support users of IT services and solutions, and choosing the most appropriate tools and techniques. Evaluate the pros and cons of all the methodologies and tools available. Choose the most efficient and effective methodology."
export const e8_7_2_6: Element = {
  id: "8.7.2.6", level: 4, parent: E8_7_2,
  pcf_id: 20879,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: hole("not derived yet"),
};
