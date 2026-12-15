// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_4_3: Element = {
  id: "8.4.3", level: 3, parent: "8.4",
  apqc: { pcf_id: 20776, name: "Define and execute business information lifecycle planning and control", definition: "Develop and implement strategies to plan and manage the flow of an information system's data from creation and initial storage to the time when it becomes obsolete and deleted." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.6.4","kind":"control"},{"to":"7.2.5","kind":"control"},{"to":"13.6.7","kind":"control"},{"to":"13.8.4","kind":"control"},{"to":"2.1.4","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_4_3_1: Element = {
  id: "8.4.3.1", level: 4, parent: "8.4.3",
  apqc: { pcf_id: 20777, name: "Define and maintain enterprise information policies, standards, and procedures", definition: "Outlining and establishing policies for information and setting information standards and procedures. Establish policies to regulate the creation, use, storage, access, communication, and dissemination of information." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to regulate the creation , use , storage , access , communication , and dissemination of information", DEFINITION_CUE, 0.84),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_4_3_2: Element = {
  id: "8.4.3.2", level: 4, parent: "8.4.3",
  apqc: { pcf_id: 20778, name: "Implement and execute data administration responsibilities", definition: "Implementing and executing strategies for processes and technologies that support the collection, managing, and storing of data." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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
