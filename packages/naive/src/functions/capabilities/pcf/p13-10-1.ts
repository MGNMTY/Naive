// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E2_1_2, E2_3_1, E2_3_3 } from "../../products/pcf/handles.ts";
import { E3_3_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_1_1, E4_2_1, E4_2_3, E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { E10_1_4, E10_4_4, E10_4_7, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_2_1, E13_9_3, E13_10, E13_10_1, E13_10_1_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21589, name: "Develop sustainability capability"
// APQC PCF 8.0, element 21589, definition: "Developing sustainability (ESG) capabilities for the organization. Understand and communicate legal, regulatory, and social/environmental requirements. Establish policies, objectives, guidelines and approaches for ESG efforts and reporting."
export const e13_10_1: Element = {
  id: "13.10.1", level: 3, parent: E13_10,
  pcf_id: 21589,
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
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E4_2_1,"kind":"control"},{"to":E2_1_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_3_7,"kind":"control"},{"to":E4_1_1,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E10_4_4,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E13_9_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21590, name: "Identify sustainability requirements"
// APQC PCF 8.0, element 21590, definition: "Identifying, documenting, and communicating sustainability requirements. Closely examine all standards and matters of compliance relating to ESG. Determine protocols or standards to comply with, set by regulatory agencies or the organizations stakeholders."
export const e13_10_1_1: Element = {
  id: "13.10.1.1", level: 4, parent: E13_10_1,
  pcf_id: 21590,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.42), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21591, name: "Define sustainability disclosure requirements"
// APQC PCF 8.0, element 21591, definition: "Defining and communicating sustainability disclosure requirements. Clarify and align disclosure requirements to other organizational reporting requirements and needs. Integrate preparation and reporting activities."
export const e13_10_1_1_1: Element = {
  id: "13.10.1.1.1", level: 5, parent: E13_10_1_1,
  pcf_id: 21591,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21592, name: "Define sustainability governance requirements"
// APQC PCF 8.0, element 21592, definition: "Defining governance requirements for sustainability. Include structure, roles, alignment to organization models, processes and standards to be applied."
export const e13_10_1_1_2: Element = {
  id: "13.10.1.1.2", level: 5, parent: E13_10_1_1,
  pcf_id: 21592,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21593, name: "Define sustainability functional and performance requirements"
// APQC PCF 8.0, element 21593, definition: "Defining functional and performance requirements for sustainability. Align with ESG strategies, goals, and the implementation of sustainability efforts across the organization, provide a roadmap and visibility to shared and collective requirements."
export const e13_10_1_1_3: Element = {
  id: "13.10.1.1.3", level: 5, parent: E13_10_1_1,
  pcf_id: 21593,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21594, name: "Establish sustainability goals/objectives"
// APQC PCF 8.0, element 21594, definition: "Establishing organizational sustainability goals/objectives. Gather, align, and promote organization-wide sustainability goals that collectively address the overall sustainability requirements. Ensure the goals are measurable and have qualitative and quantitative targets."
export const e13_10_1_2: Element = {
  id: "13.10.1.2", level: 4, parent: E13_10_1,
  pcf_id: 21594,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21595, name: "Create sustainability policies"
// APQC PCF 8.0, element 21595, definition: "Establishing, documenting, and communicating sustainability policies. Develop policies, written procedures, and supporting tools to dictate how the organization will meet policy requirements."
export const e13_10_1_3: Element = {
  id: "13.10.1.3", level: 4, parent: E13_10_1,
  pcf_id: 21595,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to dictate how the organization will meet policy requirements", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21596, name: "Define sustainability measures"
// APQC PCF 8.0, element 21596, definition: "Defining sustainability measures. Provide organization-wide measures, to include data collection strategies, calculations, analytics, and reporting formats."
export const e13_10_1_4: Element = {
  id: "13.10.1.4", level: 4, parent: E13_10_1,
  pcf_id: 21596,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21597, name: "Create sustainability plan(s)"
// APQC PCF 8.0, element 21597, definition: "Creating sustainability plans. Develop and socialize sustainability plans for the organization, functional units, and support services. Ensure alignment to sustainability requirements, goals, and governance."
export const e13_10_1_5: Element = {
  id: "13.10.1.5", level: 4, parent: E13_10_1,
  pcf_id: 21597,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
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
