// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e4_1_8: Element = {
  id: "4.1.8", level: 3, parent: "4.1",
  apqc: { pcf_id: 10368, name: "Develop quality standards and procedures", definition: "Developing standards and procedures for maintaining the quality of products/services. Establish desired quality targets. Create standardized procedures for the quality. Ensure quality specifications are effectively communicated." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.3.2","kind":"control"},{"to":"5.3.3","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"4.3.1","kind":"control"},{"to":"4.3.3","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"5.3.4","kind":"control"},{"to":"8.5.5","kind":"control"},{"to":"8.6.5","kind":"control"},{"to":"8.7.3","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"10.2.4","kind":"control"},{"to":"13.1.4","kind":"control"},{"to":"13.6.5","kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

export const e4_1_8_1: Element = {
  id: "4.1.8.1", level: 4, parent: "4.1.8",
  apqc: { pcf_id: 10371, name: "Establish quality targets", definition: "Defining specific qualitative and quantitative target figures." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e4_1_8_2: Element = {
  id: "4.1.8.2", level: 4, parent: "4.1.8",
  apqc: { pcf_id: 10372, name: "Develop standard testing procedures", definition: "Creating standard procedures for testing the quality of products/services. Describe the steps of key processes to help ensure consistent and quality output. Define the routine instructions for performing the quality testing activity." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e4_1_8_3: Element = {
  id: "4.1.8.3", level: 4, parent: "4.1.8",
  apqc: { pcf_id: 10373, name: "Communicate quality specifications", definition: "Communicating the desired quality specifications to the manufacturing units, as well as the distribution centers, to avoid any misunderstanding or misinterpretation." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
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
