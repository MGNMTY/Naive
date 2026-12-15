// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e8_2_7: Element = {
  id: "8.2.7", level: 3, parent: "8.2",
  apqc: { pcf_id: 20699, name: "Define and manage technology innovation", definition: "Outline and manage the innovation of technology within the organization. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Research and understand emerging future technological concepts and capabilities. Plan for IT innovation investments. Plan and execute viable innovation projects." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_7_1: Element = {
  id: "8.2.7.1", level: 4, parent: "8.2.7",
  apqc: { pcf_id: 20700, name: "Establish selection criteria for research initiatives", definition: "Establishing the standard for selecting IT research initiatives to align with organizational criteria for implementing future technologies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to align with organizational criteria for implementing future technologies", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_7_2: Element = {
  id: "8.2.7.2", level: 4, parent: "8.2.7",
  apqc: { pcf_id: 20701, name: "Analyze emerging technology concepts", definition: "Assessing new and future technologies relevant to the organization's vision of its IT capabilities." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_7_3: Element = {
  id: "8.2.7.3", level: 4, parent: "8.2.7",
  apqc: { pcf_id: 20702, name: "Identify technology concepts and capabilities", definition: "Identification of conceptual elements that define the benefits of technology to business." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_7_4: Element = {
  id: "8.2.7.4", level: 4, parent: "8.2.7",
  apqc: { pcf_id: 20703, name: "Execute IT research projects", definition: "Implement information technology research projects that focus on meeting the goals of the organization's IT services and capabilities." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_7_5: Element = {
  id: "8.2.7.5", level: 4, parent: "8.2.7",
  apqc: { pcf_id: 20939, name: "Evaluate IT research project outcomes", definition: "Assessing IT research projects based on defined outcome expectations." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"defined outcome expectations","source":"APQC definition"}], DEFINITION_CUE, 0.97, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_7_6: Element = {
  id: "8.2.7.6", level: 4, parent: "8.2.7",
  apqc: { pcf_id: 20704, name: "Identify and promote viable concepts", definition: "Determine project viability. Promote relevant IT innovations that meet business objectives." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_7_7: Element = {
  id: "8.2.7.7", level: 4, parent: "8.2.7",
  apqc: { pcf_id: 20705, name: "Develop and plan IT investment projects", definition: "Develop and plan long-term allocation of funds for information technology endeavors to meet business goals." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.57), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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
