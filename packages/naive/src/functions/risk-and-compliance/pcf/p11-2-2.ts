// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_8 } from "../../strategy/pcf/handles.ts";
import { E2_1_4, E2_2_2, E2_3_1 } from "../../products/pcf/handles.ts";
import { E3_2_2, E3_2_6, E3_3_3, E3_3_4, E3_3_7, E3_5_6, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { E8_5_3 } from "../../it/pcf/handles.ts";
import { E11_2, E11_2_2 } from "./handles.ts";
import { E13_6_5 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 16463, name: "Manage regulatory compliance"
// APQC PCF 8.0, element 16463, definition: "Obeying laws, guidelines, strategies, and stipulations related to the business."
export const e11_2_2: Element = {
  id: "11.2.2", level: 3, parent: E11_2,
  pcf_id: 16463,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("comply", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E1_2_8,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_2_2,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E3_2_2,"kind":"control"},{"to":E3_2_6,"kind":"control"},{"to":E3_3_3,"kind":"control"},{"to":E3_3_4,"kind":"control"},{"to":E3_3_7,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 16464, name: "Develop regulatory compliance procedures"
// APQC PCF 8.0, element 16464, definition: "Developing procedures and methodologies to comply with relevant laws and regulations of an organization's obedience to laws, guidelines, strategies and stipulations related to business."
export const e11_2_2_1: Element = {
  id: "11.2.2.1", level: 4, parent: E11_2_2,
  pcf_id: 16464,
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
  purpose: proposed("to comply with relevant laws and regulations of an organization 's obedience to laws , guidelines , strategies and stipulations related to business", DEFINITION_CUE, 0.73),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16465, name: "Identify applicable regulatory requirements"
// APQC PCF 8.0, element 16465, definition: "Determining the regulatory requirements that are most appropriate for the organization. Identify goals in order to follow the appropriate rules and regulations, guidelines, and strategies."
export const e11_2_2_2: Element = {
  id: "11.2.2.2", level: 4, parent: E11_2_2,
  pcf_id: 16465,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.58), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("follow the appropriate rules", DEFINITION_CUE, 0.82, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16466, name: "Monitor the regulatory environment for changing or emerging regulations"
// APQC PCF 8.0, element 16466, definition: "Analyzing and overseeing the regulatory environment in order to spot any changing or emerging regulations. This process element calls upon the organization to monitor the regulatory environment for any new statutes, policies, and enactments issued by the respective government authorities or those which have been updated."
export const e11_2_2_3: Element = {
  id: "11.2.2.3", level: 4, parent: E11_2_2,
  pcf_id: 16466,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16467, name: "Assess current compliance position and identify weaknesses or shortfalls therein"
// APQC PCF 8.0, element 16467, definition: "Evaluating current regulatory policies and regulations. Assess their performance. Make necessary changes."
export const e11_2_2_4: Element = {
  id: "11.2.2.4", level: 4, parent: E11_2_2,
  pcf_id: 16467,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16468, name: "Implement missing or stronger regulatory compliance controls and policies"
// APQC PCF 8.0, element 16468, definition: "Assessing the current policies and policies. Implement missing and necessary changes environmental changes, political changes, technological changes, etc."
export const e11_2_2_5: Element = {
  id: "11.2.2.5", level: 4, parent: E11_2_2,
  pcf_id: 16468,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16469, name: "Monitor and test regulatory compliance position and existing controls"
// APQC PCF 8.0, element 16469, definition: "Monitoring, appraising, and evaluating the compliance position of the organization in order to fine-tune for effective remediation. Track efforts for handling regulatory and compliance requirements necessitated by law. Test the robustness of internal frameworks, procedures, and approaches for dealing with these requirements, in order to clearly identify any necessary changes."
export const e11_2_2_6: Element = {
  id: "11.2.2.6", level: 4, parent: E11_2_2,
  pcf_id: 16469,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("fine - tune for effective remediation", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19595, name: "Compile and communicate compliance scorecard(s)"
// APQC PCF 8.0, element 19595, definition: "Creating a graphical representation of metrics in order to communicate the general health of the organization in relation to risk and compliancy."
export const e11_2_2_7: Element = {
  id: "11.2.2.7", level: 4, parent: E11_2_2,
  pcf_id: 19595,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("compile", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("communicate the general health of the organization in relation to risk", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19596, name: "Compile and communicate internal and regulatory compliance reports"
// APQC PCF 8.0, element 19596, definition: "Submitting compliance reports to regulatory agencies. These reports can be made to environmental, securities, or human resources agencies as stipulated by the local governing body."
export const e11_2_2_8: Element = {
  id: "11.2.2.8", level: 4, parent: E11_2_2,
  pcf_id: 19596,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("compile", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16470, name: "Maintain relationships with regulators as appropriate"
// APQC PCF 8.0, element 16470, definition: "Developing and preserving relationships with the regulators, without compromising the legal basis of the relationship."
export const e11_2_2_9: Element = {
  id: "11.2.2.9", level: 4, parent: E11_2_2,
  pcf_id: 16470,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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
