// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_8_1: Element = {
  id: "9.8.1", level: 3, parent: "9.8",
  apqc: { pcf_id: 10762, name: "Establish internal controls, policies, and procedures", definition: "Forming rules and regulations to ensure the achievement of effectiveness, proficiency of operations, and reliability of financial reporting." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the achievement of effectiveness", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.3.5","kind":"control"},{"to":"2.1.4","kind":"control"},{"to":"3.5.4","kind":"control"},{"to":"3.5.6","kind":"control"},{"to":"3.5.7","kind":"control"},{"to":"4.2.3","kind":"control"},{"to":"4.2.4","kind":"control"},{"to":"4.3.2","kind":"control"},{"to":"4.3.4","kind":"control"},{"to":"4.4.3","kind":"control"},{"to":"5.3.3","kind":"control"},{"to":"5.3.4","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"7.2.1","kind":"control"}], PAIRWISE_ARROWS, 1),
};

export const e9_8_1_1: Element = {
  id: "9.8.1.1", level: 4, parent: "9.8.1",
  apqc: { pcf_id: 10914, name: "Establish board of directors and audit committee", definition: "Establishing board of directors and auditing committee in order to assign roles and responsibilities for internal controls." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("assign roles", DEFINITION_CUE, 0.78, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_8_1_2: Element = {
  id: "9.8.1.2", level: 4, parent: "9.8.1",
  apqc: { pcf_id: 10915, name: "Define and communicate code of ethics", definition: "Outlining and communicating a code of ethics act responsibly." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e9_8_1_3: Element = {
  id: "9.8.1.3", level: 4, parent: "9.8.1",
  apqc: { pcf_id: 10916, name: "Assign roles and responsibility for internal controls", definition: "Defining roles, responsibilities, and accountabilities for effectiveness and proficiency of operations and reliability of financial reporting." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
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

export const e9_8_1_4: Element = {
  id: "9.8.1.4", level: 4, parent: "9.8.1",
  apqc: { pcf_id: 11250, name: "Define business process objectives and risks", definition: "Outlining the objectives and risks associated with a process. Delineate process goals. Determine the risks attached to it. Determine what the process is meant to accomplish, potential issues, a timeline of potential risks, the scope and potential impact of risks, etc." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e9_8_1_5: Element = {
  id: "9.8.1.5", level: 4, parent: "9.8.1",
  apqc: { pcf_id: 11251, name: "Define entity/unit risk tolerances", definition: "Outlining the risk tolerance levels of individual units, as well as the organization as a whole. Determine the specific maximum risk to take in quantitative terms for each relevant risk subcategory, including strategic, operational, financial, and compliance risks." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("tolerance", NAME_PARSE, null, ["grounded"]) },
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
