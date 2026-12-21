// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { E8_3, E8_3_2, E8_3_8 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20716, name: "Develop IT resilience strategy"
// APQC PCF 8.0, element 20716, definition: "Developing resilience strategies across IT and cybersecurity functions to proactively avoid risks and disruptions. Identify critical risks, prioritize them based on business needs, and establish mitigation approaches to ensure the organization’s ability to adapt and recover from cyber and IT-related threats."
export const e8_3_2: Element = {
  id: "8.3.2", level: 3, parent: E8_3,
  pcf_id: 20716,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the organization ’s ability to adapt", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20717, name: "Determine IT delivery resiliency"
// APQC PCF 8.0, element 20717, definition: "Determining resilience strategies to ensure that IT effectively manages it's delivery process to mitigate risk."
export const e8_3_2_1: Element = {
  id: "8.3.2.1", level: 4, parent: E8_3_2,
  pcf_id: 20717,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that IT effectively manages it 's delivery process to mitigate risk", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20718, name: "Determine critical IT risks"
// APQC PCF 8.0, element 20718, definition: "Determining risks that could disrupt objectives of IT including physical, security, data, network, and cybersecurity."
export const e8_3_2_2: Element = {
  id: "8.3.2.2", level: 4, parent: E8_3_2,
  pcf_id: 20718,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20719, name: "Prioritize IT risks"
// APQC PCF 8.0, element 20719, definition: "Prioritize potential IT risks based on business need to ensure overall IT stability."
export const e8_3_2_3: Element = {
  id: "8.3.2.3", level: 4, parent: E8_3_2,
  pcf_id: 20719,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prioritize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("business need to ensure overall IT stability", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20720, name: "Establish mitigation approaches for IT risks"
// APQC PCF 8.0, element 20720, definition: "Establishing activities to improve opportunities and lessen threats for IT."
export const e8_3_2_4: Element = {
  id: "8.3.2.4", level: 4, parent: E8_3_2,
  pcf_id: 20720,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve opportunities and lessen threats for IT", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
