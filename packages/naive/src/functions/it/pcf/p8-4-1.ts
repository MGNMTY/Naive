// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_3_2, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E8_1_5, E8_2_5, E8_3_8, E8_4, E8_4_1, E8_5_5, E8_7_6, E8_7_7, E8_7_8 } from "./handles.ts";
import { E13_6_4, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 20766, name: "Define business information and analytics strategy"
// APQC PCF 8.0, element 20766, definition: "Create an organization-wide strategy for the IT function by combining skills, technologies, applications, and processes in order to attain organizations objectives. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
export const e8_4_1: Element = {
  id: "8.4.1", level: 3, parent: E8_4,
  pcf_id: 20766,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("attain organizations objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E7_7_8,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_1_5,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_8_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20767, name: "Establish data, information, and analytic objectives"
// APQC PCF 8.0, element 20767, definition: "Implementing strategies for securing and ensuring the privacy of data flows throughout the organization. Create protocols and guidelines for individual IT components. Outline analytic objectives in order to avoid misuse of information."
export const e8_4_1_1: Element = {
  id: "8.4.1.1", level: 4, parent: E8_4_1,
  pcf_id: 20767,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("avoid misuse of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20768, name: "Establish data, information, and analytic governance"
// APQC PCF 8.0, element 20768, definition: "Creating a set of guidelines that ensure effective and efficient use of IT. Define data, information, and analytic governance to reach the organization's goal."
export const e8_4_1_2: Element = {
  id: "8.4.1.2", level: 4, parent: E8_4_1,
  pcf_id: 20768,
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

// APQC PCF 8.0, element 20769, name: "Access IT data/analytic capabilities"
// APQC PCF 8.0, element 20769, definition: "Determining the request for data accessibility and analysis. Review the details based on internal data security policies and permit data access only if internal policies and data access parameters are met."
export const e8_4_1_3: Element = {
  id: "8.4.1.3", level: 4, parent: E8_4_1,
  pcf_id: 20769,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("acces", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":owed("internal-data-security-policies", "control", "a phrase of APQC's definition, not a control", "internal data security policies"),"source":"APQC definition"},{"ref":owed("internal-policies", "control", "a phrase of APQC's definition, not a control", "internal policies"),"source":"APQC definition"}], DEFINITION_CUE, 0.99, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
