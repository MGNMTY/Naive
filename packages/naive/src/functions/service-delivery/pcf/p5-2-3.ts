// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_4_5 } from "../../supply-chain/pcf/handles.ts";
import { E5_2, E5_2_3, E5_3_3, E5_3_4, E5_4_1, E5_4_2, E5_4_3 } from "./handles.ts";
import { E6_2_1, E6_2_2, E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { E8_1_5, E8_1_6, E8_5_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 12127, name: "Enable service delivery resources"
// APQC PCF 8.0, element 12127, definition: "Instituting training to enable resources to provide service delivery to the customer. Develop a training plan. Create materials that provide for operation and technical training. Schedule, perform, and evaluate training."
export const e5_2_3: Element = {
  id: "5.2.3", level: 3, parent: E5_2,
  pcf_id: 12127,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("enable", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("enable resources to provide service delivery to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E6_2_2,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E5_4_3,"kind":"mechanism"},{"to":E8_5_5,"kind":"mechanism"},{"to":E6_3_2,"kind":"mechanism"},{"to":E8_1_5,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E1_3_5,"kind":"mechanism"},{"to":E4_4_5,"kind":"mechanism"},{"to":E6_2_1,"kind":"mechanism"},{"to":E5_3_4,"kind":"mechanism"},{"to":E5_4_1,"kind":"mechanism"},{"to":E8_1_6,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 12128, name: "Develop service delivery training plan"
// APQC PCF 8.0, element 12128, definition: "Creating a detailed summary of all the actions relevant to teaching a person a particular skill or type of behavior. Determine who will deliver the training. Determine when and where the apprentice or trainee needs to go to receive the structured component of the training."
export const e5_2_3_1: Element = {
  id: "5.2.3.1", level: 4, parent: E5_2_3,
  pcf_id: 12128,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12129, name: "Develop training materials"
// APQC PCF 8.0, element 12129, definition: "Developing materials necessary to provide comprehensive training for the skills or behavior needed to deliver services. This can be any number for formats such as classroom or computer based training."
export const e5_2_3_2: Element = {
  id: "5.2.3.2", level: 4, parent: E5_2_3,
  pcf_id: 12129,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide comprehensive training for the skills or behavior needed to deliver services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12131, name: "Manage training schedule"
// APQC PCF 8.0, element 12131, definition: "Providing training to the employee within a manageable timeframe to meet the needs of both the individual and the organization."
export const e5_2_3_3: Element = {
  id: "5.2.3.3", level: 4, parent: E5_2_3,
  pcf_id: 12131,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the needs of both the individual", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12132, name: "Deliver operations training"
// APQC PCF 8.0, element 12132, definition: "Educating service delivery personnel on all aspects of the operations process of the organization."
export const e5_2_3_4: Element = {
  id: "5.2.3.4", level: 4, parent: E5_2_3,
  pcf_id: 12132,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12133, name: "Deliver technical training"
// APQC PCF 8.0, element 12133, definition: "Ensuring that all personnel are trained on all technical aspects of service delivery to include compliance with constraints on how advanced technologies including artificial intelligence (AI) are used."
export const e5_2_3_5: Element = {
  id: "5.2.3.5", level: 4, parent: E5_2_3,
  pcf_id: 12133,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":owed("to-include-compliance-with-constraints-on-how-advanced-technologies-including-artificial-intelligence-ai-are-used", "control", "a phrase of APQC's definition, not a control", "to include compliance with constraints on how advanced technologies including artificial intelligence ( AI ) are used"),"source":"APQC definition"}], DEFINITION_CUE, 0.75),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20057, name: "Perform skill and capability testing"
// APQC PCF 8.0, element 20057, definition: "Verifying that training provided to the person was successful through the administration testing and the application of skills for practical use."
export const e5_2_3_6: Element = {
  id: "5.2.3.6", level: 4, parent: E5_2_3,
  pcf_id: 20057,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("the-administration-testing", "role", "a phrase of APQC's definition, not a role", "the administration testing"),"place":"inside"}, DEFINITION_CUE, 0.86, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12135, name: "Evaluate training effectiveness"
// APQC PCF 8.0, element 12135, definition: "Eliciting feedback from various sources to evaluate the training provided. This can be achieved through testing and the practical application of skills. Additionally, manager or student feedback can be garnered to evaluate training effectiveness."
export const e5_2_3_7: Element = {
  id: "5.2.3.7", level: 4, parent: E5_2_3,
  pcf_id: 12135,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("testing", "role", "a phrase of APQC's definition, not a role", "testing"),"place":"inside"}, DEFINITION_CUE, 0.98, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to evaluate training effectiveness", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
