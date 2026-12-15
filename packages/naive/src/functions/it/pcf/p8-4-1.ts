// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_4_1: Element = {
  id: "8.4.1", level: 3, parent: "8.4",
  apqc: { pcf_id: 20766, name: "Define business information and analytics strategy", definition: "Create an organization-wide strategy for the IT function by combining skills, technologies, applications, and processes in order to attain organizations objectives. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("attain organizations objectives", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.4.2","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"7.7.8","kind":"control"},{"to":"8.2.5","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"8.1.5","kind":"control"},{"to":"8.3.8","kind":"control"},{"to":"8.5.5","kind":"control"},{"to":"8.7.7","kind":"control"},{"to":"8.7.8","kind":"control"},{"to":"13.6.4","kind":"control"},{"to":"13.8.4","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_4_1_1: Element = {
  id: "8.4.1.1", level: 4, parent: "8.4.1",
  apqc: { pcf_id: 20767, name: "Establish data, information, and analytic objectives", definition: "Implementing strategies for securing and ensuring the privacy of data flows throughout the organization. Create protocols and guidelines for individual IT components. Outline analytic objectives in order to avoid misuse of information." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("avoid misuse of information", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_4_1_2: Element = {
  id: "8.4.1.2", level: 4, parent: "8.4.1",
  apqc: { pcf_id: 20768, name: "Establish data, information, and analytic governance", definition: "Creating a set of guidelines that ensure effective and efficient use of IT. Define data, information, and analytic governance to reach the organization's goal." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e8_4_1_3: Element = {
  id: "8.4.1.3", level: 4, parent: "8.4.1",
  apqc: { pcf_id: 20769, name: "Access IT data/analytic capabilities", definition: "Determining the request for data accessibility and analysis. Review the details based on internal data security policies and permit data access only if internal policies and data access parameters are met." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("acces", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"internal data security policies","source":"APQC definition"},{"ref":"internal policies","source":"APQC definition"}], DEFINITION_CUE, 0.99, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
