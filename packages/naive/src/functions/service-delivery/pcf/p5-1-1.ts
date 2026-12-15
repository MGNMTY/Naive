// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_1_1: Element = {
  id: "5.1.1", level: 3, parent: "5.1",
  apqc: { pcf_id: 20027, name: "Establish service delivery governance", definition: "Establishing service delivery governance through a system that manages performance, development, and direction. Allow for customer feedback on delivery satisfaction." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"a system that manages performance"}, DEFINITION_CUE, 0.93, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.4.2","kind":"control"},{"to":"4.4.4","kind":"control"},{"to":"8.6.4","kind":"control"},{"to":"8.7.8","kind":"control"},{"to":"6.2.1","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"8.5.5","kind":"control"},{"to":"8.6.1","kind":"control"},{"to":"8.6.2","kind":"control"},{"to":"8.6.5","kind":"control"},{"to":"8.7.6","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e5_1_1_1: Element = {
  id: "5.1.1.1", level: 4, parent: "5.1.1",
  apqc: { pcf_id: 20028, name: "Set up and maintain service delivery governance and management system", definition: "Providing a system for which to manage customer needs and a structure for which to facilitate service delivery to fulfill those needs." },
  verb: { generic: hole("not derived yet"), content: proposed("set", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_1_1_2: Element = {
  id: "5.1.1.2", level: 4, parent: "5.1.1",
  apqc: { pcf_id: 20029, name: "Manage service delivery performance", definition: "Conducting and implementing performance measures to ensure successful delivery of service to the customer." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure successful delivery of service to the customer", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_1_1_3: Element = {
  id: "5.1.1.3", level: 4, parent: "5.1.1",
  apqc: { pcf_id: 20030, name: "Manage service delivery development and direction", definition: "Providing guidance of resources to ensure that the development and direction of service delivery is in line with customer needs." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the development", DEFINITION_CUE, 0.85, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_1_1_4: Element = {
  id: "5.1.1.4", level: 4, parent: "5.1.1",
  apqc: { pcf_id: 20031, name: "Solicit feedback from customer on service delivery satisfaction", definition: "Engaging the customer post delivery to gauge the effectiveness of services rendered in order to improve on key delivery functions going forward." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.37), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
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
