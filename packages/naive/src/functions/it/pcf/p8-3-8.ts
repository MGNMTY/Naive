// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3, E8_3_8, E8_3_8_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20756, name: "Manage IT user identity and authorization"
// APQC PCF 8.0, element 20756, definition: "The process of identifying, authenticating, and authorizing IT users to have access to applications, systems, IT components, or networks by associating user rights and restrictions with established identities."
export const e8_3_8: Element = {
  id: "8.3.8", level: 3, parent: E8_3,
  pcf_id: 20756,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to have access to applications , systems , IT components , or networks by associating user rights and restrictions with established identities", DEFINITION_CUE, 0.79),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20757, name: "Support integration of identity and authorization policies"
// APQC PCF 8.0, element 20757, definition: "Create and implement policies that integrate authorization policies with authorized profiles of users meant to access network resources."
export const e8_3_8_1: Element = {
  id: "8.3.8.1", level: 4, parent: E8_3_8,
  pcf_id: 20757,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("integrate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20758, name: "Manage IT user directory"
// APQC PCF 8.0, element 20758, definition: "Managing directory of user profiles and access requirements across different levels in the organization's IT network."
export const e8_3_8_2: Element = {
  id: "8.3.8.2", level: 4, parent: E8_3_8,
  pcf_id: 20758,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20759, name: "Manage IT user authorization"
// APQC PCF 8.0, element 20759, definition: "Managing the process of authorizing IT users to access applications, systems, IT components, or networks by associating user rights."
export const e8_3_8_3: Element = {
  id: "8.3.8.3", level: 4, parent: E8_3_8,
  pcf_id: 20759,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("authorizate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20760, name: "Manage IT user authentication mechanisms"
// APQC PCF 8.0, element 20760, definition: "Create and manage the process to authenticate IT users from user directory based on the internal policies."
export const e8_3_8_4: Element = {
  id: "8.3.8.4", level: 4, parent: E8_3_8,
  pcf_id: 20760,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21691, name: "Implement multi-factor authentication (MFA)"
// APQC PCF 8.0, element 21691, definition: "Adopting MFA to ensure secure user authentication across all systems."
export const e8_3_8_4_1: Element = {
  id: "8.3.8.4.1", level: 5, parent: E8_3_8_4,
  pcf_id: 21691,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("authenticate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure secure user authentication across all systems", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21692, name: "Implement identity federation and single sign-on (SSO)"
// APQC PCF 8.0, element 21692, definition: "Integrating identity federation and SSO solutions to enhance user experience and security."
export const e8_3_8_4_2: Element = {
  id: "8.3.8.4.2", level: 5, parent: E8_3_8_4,
  pcf_id: 21692,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("federate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20761, name: "Audit IT user identity and authorization systems"
// APQC PCF 8.0, element 20761, definition: "Examine the processes responsible for reviewing IT user identity and authorization."
export const e8_3_8_5: Element = {
  id: "8.3.8.5", level: 4, parent: E8_3_8,
  pcf_id: 20761,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20762, name: "Respond to IT information security and network breaches"
// APQC PCF 8.0, element 20762, definition: "Address any form of unauthorized network breach such as unauthorized access or usage of data, applications, services, networks, and/or devices. Identify the root cause and take corrective measures to resolve the breach."
export const e8_3_8_6: Element = {
  id: "8.3.8.6", level: 4, parent: E8_3_8,
  pcf_id: 20762,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20763, name: "Conduct penetration testing"
// APQC PCF 8.0, element 20763, definition: "Conduct penetration testing (pen test) through an authorized stimulated attack to identify security weakness in an IT environment by evaluating the system or network with various harmful techniques."
export const e8_3_8_7: Element = {
  id: "8.3.8.7", level: 4, parent: E8_3_8,
  pcf_id: 20763,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20764, name: "Audit integration of user identity and authorization systems"
// APQC PCF 8.0, element 20764, definition: "Reviewing the processes responsible for integration of user identity and access authorization in order to confirm that all the required regulations are followed."
export const e8_3_8_8: Element = {
  id: "8.3.8.8", level: 4, parent: E8_3_8,
  pcf_id: 20764,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("confirm that all the required regulations are followed", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
