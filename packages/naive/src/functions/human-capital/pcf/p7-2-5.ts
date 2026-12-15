// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_2_5: Element = {
  id: "7.2.5", level: 3, parent: "7.2",
  apqc: { pcf_id: 10444, name: "Manage applicant information", definition: "Creating and maintaining a system for managing the information of applicants. Create records for all candidates who apply. Maintain and track information through the use applicant-tracking systems." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.42), content: proposed("informate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"the use applicant - tracking systems"}, DEFINITION_CUE, 0.99),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"7.2.3","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"7.2.4","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"7.7.7","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e7_2_5_1: Element = {
  id: "7.2.5.1", level: 4, parent: "7.2.5",
  apqc: { pcf_id: 10460, name: "Obtain candidate background information", definition: "Conducting a background investigation on the candidates with the objective of gathering and compiling criminal, commercial, medical, and financial information." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_5_2: Element = {
  id: "7.2.5.2", level: 4, parent: "7.2.5",
  apqc: { pcf_id: 10466, name: "Create applicant record", definition: "Creating and documenting the records of all applicants. Manage all individual applicants, including hires and non-hires. Maintain records to avoid any duplication and promote efficiency." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_5_3: Element = {
  id: "7.2.5.3", level: 4, parent: "7.2.5",
  apqc: { pcf_id: 10467, name: "Manage/track applicant data", definition: "Keeping track of all the information about the candidates who apply for jobs. Use applicant-tracking systems that can be accessed online as a central location and database for recruitment efforts." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.69), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_5_3_1: Element = {
  id: "7.2.5.3.1", level: 5, parent: "7.2.5.3",
  apqc: { pcf_id: 20124, name: "Complete position classification and level of experience", definition: "Identifying the requirements for the position to be filled. Determine the experience and skills necessary to perform the tasks outlined." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("complete", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_5_4: Element = {
  id: "7.2.5.4", level: 4, parent: "7.2.5",
  apqc: { pcf_id: 10468, name: "Archive and retain records of non-hires", definition: "Retaining and storing the records of the candidates who were rejected and not hired to ensure future availability in case the need arises. Create a centralized repository of profiles. Label these records in order to readily identify them. Add remarks for any future consideration." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure future availability in case the need arises", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
