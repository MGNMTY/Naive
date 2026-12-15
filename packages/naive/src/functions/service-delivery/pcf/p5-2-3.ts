// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_2_3: Element = {
  id: "5.2.3", level: 3, parent: "5.2",
  apqc: { pcf_id: 12127, name: "Enable service delivery resources", definition: "Instituting training to enable resources to provide service delivery to the customer. Develop a training plan. Create materials that provide for operation and technical training. Schedule, perform, and evaluate training." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("enable", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("enable resources to provide service delivery to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"mechanism"},{"to":"6.2.2","kind":"mechanism"},{"to":"5.4.2","kind":"mechanism"},{"to":"5.4.3","kind":"mechanism"},{"to":"8.5.5","kind":"mechanism"},{"to":"6.3.2","kind":"mechanism"},{"to":"8.1.5","kind":"mechanism"},{"to":"8.7.6","kind":"mechanism"},{"to":"8.7.8","kind":"mechanism"},{"to":"1.3.5","kind":"mechanism"},{"to":"4.4.5","kind":"mechanism"},{"to":"6.2.1","kind":"mechanism"},{"to":"5.3.4","kind":"mechanism"},{"to":"5.4.1","kind":"mechanism"},{"to":"8.1.6","kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

export const e5_2_3_1: Element = {
  id: "5.2.3.1", level: 4, parent: "5.2.3",
  apqc: { pcf_id: 12128, name: "Develop service delivery training plan", definition: "Creating a detailed summary of all the actions relevant to teaching a person a particular skill or type of behavior. Determine who will deliver the training. Determine when and where the apprentice or trainee needs to go to receive the structured component of the training." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e5_2_3_2: Element = {
  id: "5.2.3.2", level: 4, parent: "5.2.3",
  apqc: { pcf_id: 12129, name: "Develop training materials", definition: "Developing materials necessary to provide comprehensive training for the skills or behavior needed to deliver services. This can be any number for formats such as classroom or computer based training." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide comprehensive training for the skills or behavior needed to deliver services", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_2_3_3: Element = {
  id: "5.2.3.3", level: 4, parent: "5.2.3",
  apqc: { pcf_id: 12131, name: "Manage training schedule", definition: "Providing training to the employee within a manageable timeframe to meet the needs of both the individual and the organization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the needs of both the individual", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_2_3_4: Element = {
  id: "5.2.3.4", level: 4, parent: "5.2.3",
  apqc: { pcf_id: 12132, name: "Deliver operations training", definition: "Educating service delivery personnel on all aspects of the operations process of the organization." },
  verb: { generic: hole("not derived yet"), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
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

export const e5_2_3_5: Element = {
  id: "5.2.3.5", level: 4, parent: "5.2.3",
  apqc: { pcf_id: 12133, name: "Deliver technical training", definition: "Ensuring that all personnel are trained on all technical aspects of service delivery to include compliance with constraints on how advanced technologies including artificial intelligence (AI) are used." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"to include compliance with constraints on how advanced technologies including artificial intelligence ( AI ) are used","source":"APQC definition"}], DEFINITION_CUE, 0.75),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_2_3_6: Element = {
  id: "5.2.3.6", level: 4, parent: "5.2.3",
  apqc: { pcf_id: 20057, name: "Perform skill and capability testing", definition: "Verifying that training provided to the person was successful through the administration testing and the application of skills for practical use." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"the administration testing"}, DEFINITION_CUE, 0.86, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_2_3_7: Element = {
  id: "5.2.3.7", level: 4, parent: "5.2.3",
  apqc: { pcf_id: 12135, name: "Evaluate training effectiveness", definition: "Eliciting feedback from various sources to evaluate the training provided. This can be achieved through testing and the practical application of skills. Additionally, manager or student feedback can be garnered to evaluate training effectiveness." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"testing"}, DEFINITION_CUE, 0.98, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to evaluate training effectiveness", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
