// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_3_2, E9_3_4, E9_9, E9_9_2 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10766, name: "Process taxes"
// APQC PCF 8.0, element 10766, definition: "Processing the taxes of the organization in line with the regional taxation structure, including corporate, property, excise, and service taxes."
export const e9_9_2: Element = {
  id: "9.9.2", level: 3, parent: E9_9,
  pcf_id: 10766,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10930, name: "Perform tax planning/strategy"
// APQC PCF 8.0, element 10930, definition: "Creating and implementing strategies for taxes to be paid or collected by the business."
export const e9_9_2_1: Element = {
  id: "9.9.2.1", level: 4, parent: E9_9_2,
  pcf_id: 10930,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10931, name: "Prepare tax returns"
// APQC PCF 8.0, element 10931, definition: "Preparing and submitting tax reports for every employee to the tax department in order to show the tax paid and deducted from their salaries in the year."
export const e9_9_2_2: Element = {
  id: "9.9.2.2", level: 4, parent: E9_9_2,
  pcf_id: 10931,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("show the tax paid", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10932, name: "Prepare foreign taxes"
// APQC PCF 8.0, element 10932, definition: "Preparing reports about paid or accrued foreign taxes to an overseas country."
export const e9_9_2_3: Element = {
  id: "9.9.2.3", level: 4, parent: E9_9_2,
  pcf_id: 10932,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10933, name: "Calculate deferred taxes"
// APQC PCF 8.0, element 10933, definition: "Calculating the income that has been realized when the tax on that income has not."
export const e9_9_2_4: Element = {
  id: "9.9.2.4", level: 4, parent: E9_9_2,
  pcf_id: 10933,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.46), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10934, name: "Account for taxes"
// APQC PCF 8.0, element 10934, definition: "Managing the organization's financial accounts for the purpose of taxation. Prepare and maintain the tax paid by the organization to the country they have business in."
export const e9_9_2_5: Element = {
  id: "9.9.2.5", level: 4, parent: E9_9_2,
  pcf_id: 10934,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("taxation", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10935, name: "Monitor tax compliance"
// APQC PCF 8.0, element 10935, definition: "Checking and correcting the tax policies according to the rules and regulations set by the organization."
export const e9_9_2_6: Element = {
  id: "9.9.2.6", level: 4, parent: E9_9_2,
  pcf_id: 10935,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10936, name: "Address tax inquiries"
// APQC PCF 8.0, element 10936, definition: "Addressing any tax queries by any regulatory or government authorities. Review historical records related to taxation within the organization in order to respond to queries."
export const e9_9_2_7: Element = {
  id: "9.9.2.7", level: 4, parent: E9_9_2,
  pcf_id: 10936,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("address", NAME_PARSE, null, ["grounded"]) },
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
