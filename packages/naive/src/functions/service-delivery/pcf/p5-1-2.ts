// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_1_2: Element = {
  id: "5.1.2", level: 3, parent: "5.1",
  apqc: { pcf_id: 20032, name: "Develop service delivery strategies", definition: "Constructing strategies that identify goals, policies, processes, and procedures in relation to service delivery. Review and validate strategies. Define the workplace layout and infrastructure." },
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
  arrows: proposed([{"to":"5.4.2","kind":"control"},{"to":"5.3.4","kind":"control"},{"to":"8.7.3","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"8.7.8","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"6.2.2","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"13.1.4","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e5_1_2_1: Element = {
  id: "5.1.2.1", level: 4, parent: "5.1.2",
  apqc: { pcf_id: 20033, name: "Define service delivery goals", definition: "Aligning organization practices to meet the needs of the customer by creating service delivery goals." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the needs of the customer by creating service delivery goals", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_1_2_2: Element = {
  id: "5.1.2.2", level: 4, parent: "5.1.2",
  apqc: { pcf_id: 20034, name: "Define labor policies", definition: "Outlining labor policies for resources and ensuring that those policies meet the needs of the organization, the customer, and government regulations." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e5_1_2_3: Element = {
  id: "5.1.2.3", level: 4, parent: "5.1.2",
  apqc: { pcf_id: 20035, name: "Evaluate resource availability", definition: "Understanding the needs of the customer and providing the necessary resources to meet those requirements." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet those requirements", DEFINITION_CUE, 0.93, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_1_2_4: Element = {
  id: "5.1.2.4", level: 4, parent: "5.1.2",
  apqc: { pcf_id: 20036, name: "Define service delivery network and supply constraints", definition: "Identifying and understanding the limitations imposed upon service delivery network and supply." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.37), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["service delivery network"], DEFINITION_CUE, 0.7, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_1_2_5: Element = {
  id: "5.1.2.5", level: 4, parent: "5.1.2",
  apqc: { pcf_id: 20037, name: "Define service delivery process", definition: "Defanging policies and procedures that focus on meeting the needs and expectations of the customer within the working parameters of the organization." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e5_1_2_6: Element = {
  id: "5.1.2.6", level: 4, parent: "5.1.2",
  apqc: { pcf_id: 20038, name: "Review and validate service delivery procedures", definition: "Revisioning service delivery procedures that fall short of performance parameters. Realign procedures with specified expectations in order to provide successful service delivery." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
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

export const e5_1_2_7: Element = {
  id: "5.1.2.7", level: 4, parent: "5.1.2",
  apqc: { pcf_id: 20039, name: "Define service delivery workplace layout and infrastructure", definition: "Creating a workplace that best serves the needs of the organization and customer through strategic layout and infrastructure." },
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
