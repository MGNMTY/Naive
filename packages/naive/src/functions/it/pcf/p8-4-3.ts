// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E7_2_5 } from "../../human-capital/pcf/handles.ts";
import { E8_4, E8_4_3 } from "./handles.ts";
import { E13_6_4, E13_6_7, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20776, name: "Define and execute business information lifecycle planning and control"
// APQC PCF 8.0, element 20776, definition: "Develop and implement strategies to plan and manage the flow of an information system's data from creation and initial storage to the time when it becomes obsolete and deleted."
export const e8_4_3: Element = {
  id: "8.4.3", level: 3, parent: E8_4,
  pcf_id: 20776,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_4,"kind":"control"},{"to":E7_2_5,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E13_8_4,"kind":"control"},{"to":E2_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20777, name: "Define and maintain enterprise information policies, standards, and procedures"
// APQC PCF 8.0, element 20777, definition: "Outlining and establishing policies for information and setting information standards and procedures. Establish policies to regulate the creation, use, storage, access, communication, and dissemination of information."
export const e8_4_3_1: Element = {
  id: "8.4.3.1", level: 4, parent: E8_4_3,
  pcf_id: 20777,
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
  purpose: proposed("to regulate the creation , use , storage , access , communication , and dissemination of information", DEFINITION_CUE, 0.84),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20778, name: "Implement and execute data administration responsibilities"
// APQC PCF 8.0, element 20778, definition: "Implementing and executing strategies for processes and technologies that support the collection, managing, and storing of data."
export const e8_4_3_2: Element = {
  id: "8.4.3.2", level: 4, parent: E8_4_3,
  pcf_id: 20778,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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
