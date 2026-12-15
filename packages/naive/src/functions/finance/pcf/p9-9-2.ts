// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_9_2: Element = {
  id: "9.9.2", level: 3, parent: "9.9",
  apqc: { pcf_id: 10766, name: "Process taxes", definition: "Processing the taxes of the organization in line with the regional taxation structure, including corporate, property, excise, and service taxes." },
  verb: { generic: hole("not derived yet"), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.4","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.10","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_9_2_1: Element = {
  id: "9.9.2.1", level: 4, parent: "9.9.2",
  apqc: { pcf_id: 10930, name: "Perform tax planning/strategy", definition: "Creating and implementing strategies for taxes to be paid or collected by the business." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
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

export const e9_9_2_2: Element = {
  id: "9.9.2.2", level: 4, parent: "9.9.2",
  apqc: { pcf_id: 10931, name: "Prepare tax returns", definition: "Preparing and submitting tax reports for every employee to the tax department in order to show the tax paid and deducted from their salaries in the year." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("show the tax paid", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_9_2_3: Element = {
  id: "9.9.2.3", level: 4, parent: "9.9.2",
  apqc: { pcf_id: 10932, name: "Prepare foreign taxes", definition: "Preparing reports about paid or accrued foreign taxes to an overseas country." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_9_2_4: Element = {
  id: "9.9.2.4", level: 4, parent: "9.9.2",
  apqc: { pcf_id: 10933, name: "Calculate deferred taxes", definition: "Calculating the income that has been realized when the tax on that income has not." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.46), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_9_2_5: Element = {
  id: "9.9.2.5", level: 4, parent: "9.9.2",
  apqc: { pcf_id: 10934, name: "Account for taxes", definition: "Managing the organization's financial accounts for the purpose of taxation. Prepare and maintain the tax paid by the organization to the country they have business in." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("taxation", DEFINITION_CUE, 0.95, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_9_2_6: Element = {
  id: "9.9.2.6", level: 4, parent: "9.9.2",
  apqc: { pcf_id: 10935, name: "Monitor tax compliance", definition: "Checking and correcting the tax policies according to the rules and regulations set by the organization." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_9_2_7: Element = {
  id: "9.9.2.7", level: 4, parent: "9.9.2",
  apqc: { pcf_id: 10936, name: "Address tax inquiries", definition: "Addressing any tax queries by any regulatory or government authorities. Review historical records related to taxation within the organization in order to respond to queries." },
  verb: { generic: hole("not derived yet"), content: proposed("address", NAME_PARSE, null, ["grounded"]) },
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
