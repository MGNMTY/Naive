// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e8_3_8: Element = {
  id: "8.3.8", level: 3, parent: "8.3",
  apqc: { pcf_id: 20756, name: "Manage IT user identity and authorization", definition: "The process of identifying, authenticating, and authorizing IT users to have access to applications, systems, IT components, or networks by associating user rights and restrictions with established identities." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to have access to applications , systems , IT components , or networks by associating user rights and restrictions with established identities", DEFINITION_CUE, 0.79),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_8_1: Element = {
  id: "8.3.8.1", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20757, name: "Support integration of identity and authorization policies", definition: "Create and implement policies that integrate authorization policies with authorized profiles of users meant to access network resources." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("integrate", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_2: Element = {
  id: "8.3.8.2", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20758, name: "Manage IT user directory", definition: "Managing directory of user profiles and access requirements across different levels in the organization's IT network." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_3: Element = {
  id: "8.3.8.3", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20759, name: "Manage IT user authorization", definition: "Managing the process of authorizing IT users to access applications, systems, IT components, or networks by associating user rights." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("authorizate", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_4: Element = {
  id: "8.3.8.4", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20760, name: "Manage IT user authentication mechanisms", definition: "Create and manage the process to authenticate IT users from user directory based on the internal policies." },
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_4_1: Element = {
  id: "8.3.8.4.1", level: 5, parent: "8.3.8.4",
  apqc: { pcf_id: 21691, name: "Implement multi-factor authentication (MFA)", definition: "Adopting MFA to ensure secure user authentication across all systems." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("authenticate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure secure user authentication across all systems", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_8_4_2: Element = {
  id: "8.3.8.4.2", level: 5, parent: "8.3.8.4",
  apqc: { pcf_id: 21692, name: "Implement identity federation and single sign-on (SSO)", definition: "Integrating identity federation and SSO solutions to enhance user experience and security." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("federate", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_5: Element = {
  id: "8.3.8.5", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20761, name: "Audit IT user identity and authorization systems", definition: "Examine the processes responsible for reviewing IT user identity and authorization." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_6: Element = {
  id: "8.3.8.6", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20762, name: "Respond to IT information security and network breaches", definition: "Address any form of unauthorized network breach such as unauthorized access or usage of data, applications, services, networks, and/or devices. Identify the root cause and take corrective measures to resolve the breach." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_7: Element = {
  id: "8.3.8.7", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20763, name: "Conduct penetration testing", definition: "Conduct penetration testing (pen test) through an authorized stimulated attack to identify security weakness in an IT environment by evaluating the system or network with various harmful techniques." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_8_8: Element = {
  id: "8.3.8.8", level: 4, parent: "8.3.8",
  apqc: { pcf_id: 20764, name: "Audit integration of user identity and authorization systems", definition: "Reviewing the processes responsible for integration of user identity and access authorization in order to confirm that all the required regulations are followed." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("confirm that all the required regulations are followed", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
