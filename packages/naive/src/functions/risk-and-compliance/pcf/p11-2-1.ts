// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_2_1: Element = {
  id: "11.2.1", level: 3, parent: "11.2",
  apqc: { pcf_id: 17468, name: "Establish compliance framework and policies", definition: "Developing a set of procedures detailing an organization's progress in complying with established guidelines, provisions, and legislation." },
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
  arrows: proposed([{"to":"5.3.3","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"3.5.2","kind":"control"},{"to":"3.5.8","kind":"control"},{"to":"4.3.2","kind":"control"},{"to":"4.3.4","kind":"control"},{"to":"5.3.4","kind":"control"},{"to":"7.7.2","kind":"control"},{"to":"8.3.8","kind":"control"},{"to":"8.6.2","kind":"control"},{"to":"8.6.5","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"9.2.1","kind":"control"},{"to":"9.3.3","kind":"control"},{"to":"9.6.1","kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

export const e11_2_1_1: Element = {
  id: "11.2.1.1", level: 4, parent: "11.2.1",
  apqc: { pcf_id: 17469, name: "Develop enterprise compliance policies and procedures", definition: "Creating a standardized approach to ethics and compliance. Have a programmatic approach for compliance that focuses on the definite risks the organization faces." },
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

export const e11_2_1_2: Element = {
  id: "11.2.1.2", level: 4, parent: "11.2.1",
  apqc: { pcf_id: 17470, name: "Implement enterprise compliance activities", definition: "Implementing standardized for ethics and compliance. Have a programmatic approach, built from the top down, to enterprise compliance that focuses on the definite risks the organization faces." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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

export const e11_2_1_3: Element = {
  id: "11.2.1.3", level: 4, parent: "11.2.1",
  apqc: { pcf_id: 14133, name: "Manage internal audits", definition: "Managing accounts and prepare regular reports on financial performance." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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

export const e11_2_1_4: Element = {
  id: "11.2.1.4", level: 4, parent: "11.2.1",
  apqc: { pcf_id: 14137, name: "Maintain controls-related technologies and tools", definition: "Managing technologies and tools related to the confidentiality, integrity, and availability of data in order to ensure the security of the organization's information. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.66), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the security of the organization 's information", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
