// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { E2_1_1, E2_3_1 } from "../../products/pcf/handles.ts";
import { E3_2_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E8_1, E8_1_2, E8_1_3, E8_2_2, E8_2_7, E8_5_1, E8_6_2, E8_7_1 } from "./handles.ts";
import { E13_4_1, E13_4_2 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20612, name: "Identify IT customer transformation needs"
// APQC PCF 8.0, element 20612, definition: "Identifying changing needs of staff dependent on information technology based on continuous improvement to deliver results according to organizational goals. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
export const e8_1_2: Element = {
  id: "8.1.2", level: 3, parent: E8_1,
  pcf_id: 20612,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("continuous improvement to deliver results according to organizational goals", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: proposed([{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_1_3,"kind":"input"},{"to":E8_2_2,"kind":"input"},{"to":E8_2_7,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 20613, name: "Understand business requirements for IT capabilities"
// APQC PCF 8.0, element 20613, definition: "Understanding business requirements for the existing IT environment as well as future IT needs."
export const e8_1_2_1: Element = {
  id: "8.1.2.1", level: 4, parent: E8_1_2,
  pcf_id: 20613,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.35), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20614, name: "Understand IT landscape"
// APQC PCF 8.0, element 20614, definition: "Understanding the complete logical structure and working of the organization's IT landscape. Assess the configuration of hardware and software (IT Assets) across the organization that supports overall business operations."
export const e8_1_2_2: Element = {
  id: "8.1.2.2", level: 4, parent: E8_1_2,
  pcf_id: 20614,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20615, name: "Develop IT visioning"
// APQC PCF 8.0, element 20615, definition: "Developing goals to define IT vision. Define and document ideas, direction, and activities which enable information technology to reach these goals."
export const e8_1_2_3: Element = {
  id: "8.1.2.3", level: 4, parent: E8_1_2,
  pcf_id: 20615,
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
  purpose: proposed("to define IT vision", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20616, name: "Outline IT service expectations"
// APQC PCF 8.0, element 20616, definition: "Defining a roadmap to meet organizational expectations from information technology services while considering how it will affect the business."
export const e8_1_2_4: Element = {
  id: "8.1.2.4", level: 4, parent: E8_1_2,
  pcf_id: 20616,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("outline", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet organizational expectations from information technology services while considering how it will affect the business", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: hole("not derived yet"),
};
