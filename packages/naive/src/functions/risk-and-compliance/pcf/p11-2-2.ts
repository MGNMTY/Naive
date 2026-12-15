// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_2_2: Element = {
  id: "11.2.2", level: 3, parent: "11.2",
  apqc: { pcf_id: 16463, name: "Manage regulatory compliance", definition: "Obeying laws, guidelines, strategies, and stipulations related to the business." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("comply", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.5.6","kind":"control"},{"to":"3.5.7","kind":"control"},{"to":"3.5.8","kind":"control"},{"to":"4.3.2","kind":"control"},{"to":"8.5.3","kind":"control"},{"to":"13.6.5","kind":"control"},{"to":"1.2.8","kind":"control"},{"to":"2.1.4","kind":"control"},{"to":"2.2.2","kind":"control"},{"to":"2.3.1","kind":"control"},{"to":"3.2.2","kind":"control"},{"to":"3.2.6","kind":"control"},{"to":"3.3.3","kind":"control"},{"to":"3.3.4","kind":"control"},{"to":"3.3.7","kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

export const e11_2_2_1: Element = {
  id: "11.2.2.1", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 16464, name: "Develop regulatory compliance procedures", definition: "Developing procedures and methodologies to comply with relevant laws and regulations of an organization's obedience to laws, guidelines, strategies and stipulations related to business." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to comply with relevant laws and regulations of an organization 's obedience to laws , guidelines , strategies and stipulations related to business", DEFINITION_CUE, 0.73),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e11_2_2_2: Element = {
  id: "11.2.2.2", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 16465, name: "Identify applicable regulatory requirements", definition: "Determining the regulatory requirements that are most appropriate for the organization. Identify goals in order to follow the appropriate rules and regulations, guidelines, and strategies." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.58), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("follow the appropriate rules", DEFINITION_CUE, 0.82, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e11_2_2_3: Element = {
  id: "11.2.2.3", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 16466, name: "Monitor the regulatory environment for changing or emerging regulations", definition: "Analyzing and overseeing the regulatory environment in order to spot any changing or emerging regulations. This process element calls upon the organization to monitor the regulatory environment for any new statutes, policies, and enactments issued by the respective government authorities or those which have been updated." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

export const e11_2_2_4: Element = {
  id: "11.2.2.4", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 16467, name: "Assess current compliance position and identify weaknesses or shortfalls therein", definition: "Evaluating current regulatory policies and regulations. Assess their performance. Make necessary changes." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e11_2_2_5: Element = {
  id: "11.2.2.5", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 16468, name: "Implement missing or stronger regulatory compliance controls and policies", definition: "Assessing the current policies and policies. Implement missing and necessary changes environmental changes, political changes, technological changes, etc." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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

export const e11_2_2_6: Element = {
  id: "11.2.2.6", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 16469, name: "Monitor and test regulatory compliance position and existing controls", definition: "Monitoring, appraising, and evaluating the compliance position of the organization in order to fine-tune for effective remediation. Track efforts for handling regulatory and compliance requirements necessitated by law. Test the robustness of internal frameworks, procedures, and approaches for dealing with these requirements, in order to clearly identify any necessary changes." },
  verb: { generic: hole("not derived yet"), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("fine - tune for effective remediation", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e11_2_2_7: Element = {
  id: "11.2.2.7", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 19595, name: "Compile and communicate compliance scorecard(s)", definition: "Creating a graphical representation of metrics in order to communicate the general health of the organization in relation to risk and compliancy." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("compile", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("communicate the general health of the organization in relation to risk", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e11_2_2_8: Element = {
  id: "11.2.2.8", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 19596, name: "Compile and communicate internal and regulatory compliance reports", definition: "Submitting compliance reports to regulatory agencies. These reports can be made to environmental, securities, or human resources agencies as stipulated by the local governing body." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("compile", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e11_2_2_9: Element = {
  id: "11.2.2.9", level: 4, parent: "11.2.2",
  apqc: { pcf_id: 16470, name: "Maintain relationships with regulators as appropriate", definition: "Developing and preserving relationships with the regulators, without compromising the legal basis of the relationship." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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
