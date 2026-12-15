// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_4_2: Element = {
  id: "8.4.2", level: 3, parent: "8.4",
  apqc: { pcf_id: 20770, name: "Define and maintain business information architecture", definition: "Creating strategies to manage the organization's information and content. Outline the architecture for information collection and communication. Administer information resources, data management and content." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage the organization 's information and content", DEFINITION_CUE, 0.91),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.4","kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

export const e8_4_2_1: Element = {
  id: "8.4.2.1", level: 4, parent: "8.4.2",
  apqc: { pcf_id: 20771, name: "Determine enterprise business information requirements", definition: "Determining strategies to manage the enterprise wide flow of business information and content. Outline the required architecture for information resources." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage the enterprise wide flow of business information and content", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_4_2_2: Element = {
  id: "8.4.2.2", level: 4, parent: "8.4.2",
  apqc: { pcf_id: 20772, name: "Define enterprise data models", definition: "Define different ways of representation, usage, and identification of data with independent or interdependent sources across the organization." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e8_4_2_3: Element = {
  id: "8.4.2.3", level: 4, parent: "8.4.2",
  apqc: { pcf_id: 20773, name: "Identify and understand external data sources", definition: "Identifying and understanding external sources of data in relevance of reliability, security, and authenticity." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e8_4_2_4: Element = {
  id: "8.4.2.4", level: 4, parent: "8.4.2",
  apqc: { pcf_id: 20774, name: "Establish data ownership and stewardship responsibilities", definition: "Establishing entities responsible for data accuracy, integrity, and timeliness that can authorize or deny access to certain data. Develop data utilizing governance processes to ensure fitness of data elements." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure fitness of data elements", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_4_2_5: Element = {
  id: "8.4.2.5", level: 4, parent: "8.4.2",
  apqc: { pcf_id: 20775, name: "Maintain and evolve enterprise data and information architecture", definition: "Creating and maintaining the process of designing, creating, deploying, and managing strategies to maintain enterprise data and information architecture." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to maintain enterprise data and information architecture", DEFINITION_CUE, 0.88, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
