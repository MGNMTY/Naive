// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_4_1: Element = {
  id: "5.4.1", level: 3, parent: "5.4",
  apqc: { pcf_id: 20059, name: "Initiate service delivery", definition: "Collaborating with the customer to understand service needs. Review, understand, and modify the delivery scope with the organization needs of the customer in mind. Confirm readiness and identify, select, and assign resources. Plan for service delivery." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("initiate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to understand service needs", DEFINITION_CUE, 0.84, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e5_4_1_1: Element = {
  id: "5.4.1.1", level: 4, parent: "5.4.1",
  apqc: { pcf_id: 20060, name: "Review contract and agreed terms", definition: "Meeting with the customer, partner, and/or supplier to review the terms of the solutions contract and agree on the terms set forth." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_1_2: Element = {
  id: "5.4.1.2", level: 4, parent: "5.4.1",
  apqc: { pcf_id: 20061, name: "Understand customer requirements and define refine approach", definition: "Taking the customer requirements for a solution and applying those requirements to a refined approach for service." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_1_3: Element = {
  id: "5.4.1.3", level: 4, parent: "5.4.1",
  apqc: { pcf_id: 20062, name: "Modify/revise and approve project plan", definition: "Updating the project plan to align with the new solution approach agreed upon with the customer." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("modify", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_1_4: Element = {
  id: "5.4.1.4", level: 4, parent: "5.4.1",
  apqc: { pcf_id: 20063, name: "Review customer business objectives", definition: "Aligning the customer business objectives with the agreed service delivery solution." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_1_5: Element = {
  id: "5.4.1.5", level: 4, parent: "5.4.1",
  apqc: { pcf_id: 20064, name: "Confirm environmental readiness", definition: "Confirming that the organization has the recourses necessary to meet the expectations for the solution for service delivery." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_1_6: Element = {
  id: "5.4.1.6", level: 4, parent: "5.4.1",
  apqc: { pcf_id: 20065, name: "Identify, select, and assign resources", definition: "Identifying, selecting, and assigning resources required to deliver service to the customer. Ensure that all objectives are established and met, and the all rules of engagement have been identified and communicated." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver service to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_1_6_1: Element = {
  id: "5.4.1.6.1", level: 5, parent: "5.4.1.6",
  apqc: { pcf_id: 20066, name: "Establish people objectives", definition: "Providing the workforce with a plan of action and goals necessary to provide a service. Make sure that those objectives are met." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_1_6_2: Element = {
  id: "5.4.1.6.2", level: 5, parent: "5.4.1.6",
  apqc: { pcf_id: 20067, name: "Establish engagement rules", definition: "Establishing guidelines for how resources engage with the customer. For example, set rules of accountability, interaction, and accommodation when engaging the customer. Resources should be polite, empathetic, and attentive." },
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

export const e5_4_1_7: Element = {
  id: "5.4.1.7", level: 4, parent: "5.4.1",
  apqc: { pcf_id: 20068, name: "Plan for service delivery", definition: "Establishing a plan of action to successfully render a solution for service delivery." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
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
