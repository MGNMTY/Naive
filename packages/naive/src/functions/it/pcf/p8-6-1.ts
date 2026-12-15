// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_6_1: Element = {
  id: "8.6.1", level: 3, parent: "8.6",
  apqc: { pcf_id: 20825, name: "Develop and manage service/solution deployment strategy", definition: "Creating and implementing a strategy for the deployment of IT service/solution. Define all of the activities that make the IT function available for use. Establish the change policies for IT services and solutions. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.4.2","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"8.6.4","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"8.6.5","kind":"control"},{"to":"13.4.3","kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

export const e8_6_1_1: Element = {
  id: "8.6.1.1", level: 4, parent: "8.6.1",
  apqc: { pcf_id: 20826, name: "Assess IT deployment business impact", definition: "Evaluate the impact of IT deployment (products/services) on the business. Compare pre and post development performance, behavior of resources, and cost to assess organizational benefit." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess organizational benefit", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_6_1_2: Element = {
  id: "8.6.1.2", level: 4, parent: "8.6.1",
  apqc: { pcf_id: 20827, name: "Establish IT deployment policies", definition: "Defining deployment policies regarding IT services and solutions to allow employees to plan accordingly. Reduce the negative impact to the user community." },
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

export const e8_6_1_3: Element = {
  id: "8.6.1.3", level: 4, parent: "8.6.1",
  apqc: { pcf_id: 20828, name: "Define and create deployment procedure workflow", definition: "Outlining processes, methods, and equipment for deployment of IT solutions. Manage core operations servers like subversion server, production server, and development server, to make the IT services and solutions available for internal/client use." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make the IT services and solutions available for internal / client use", DEFINITION_CUE, 0.99),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_6_1_4: Element = {
  id: "8.6.1.4", level: 4, parent: "8.6.1",
  apqc: { pcf_id: 20829, name: "Define IT change/release standards", definition: "Establishing guidelines for the changed/released IT services and solutions to meet business objectives with optimum utilization." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet business objectives with optimum utilization", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_6_1_5: Element = {
  id: "8.6.1.5", level: 4, parent: "8.6.1",
  apqc: { pcf_id: 20830, name: "Assign deployment approval responsibilities", definition: "Coordinating development approval responsibilities based on defined change standards." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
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

export const e8_6_1_6: Element = {
  id: "8.6.1.6", level: 4, parent: "8.6.1",
  apqc: { pcf_id: 20831, name: "Analyze deployments outcomes", definition: "Evaluating the impact (pros and cons) of IT services deployment." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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
