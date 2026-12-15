// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_7_7: Element = {
  id: "8.7.7", level: 3, parent: "8.7",
  apqc: { pcf_id: 20914, name: "Manage infrastructure resource administration", definition: "Managing the resources required for administration of IT infrastructure. Manage the IT inventory and assets. Take care of the organization's IT resource capacity." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("administrate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"mechanism"},{"to":"5.4.2","kind":"mechanism"},{"to":"8.7.6","kind":"mechanism"},{"to":"8.7.8","kind":"mechanism"},{"to":"13.6.4","kind":"mechanism"},{"to":"5.3.4","kind":"mechanism"},{"to":"8.6.5","kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_7_7_1: Element = {
  id: "8.7.7.1", level: 4, parent: "8.7.7",
  apqc: { pcf_id: 20915, name: "Manage infrastructure configuration", definition: "Identifying and tracking individual configuration items, documenting functional capabilities and interdependencies of IT infrastructure. Determining the gaps and needs in order to enhance existing infrastructure configuration." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.36), content: proposed("configurate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("enhance existing infrastructure configuration", DEFINITION_CUE, 0.92, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_7_7_2: Element = {
  id: "8.7.7.2", level: 4, parent: "8.7.7",
  apqc: { pcf_id: 20916, name: "Perform infrastructure component maintenance", definition: "Evaluating and maintaining all aspects of infrastructure component maintenance. Ensure that all components of an IT infrastructure are functioning properly as per the expectation. Maintenance includes all preventative, routine, and corrective measures." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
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

export const e8_7_7_3: Element = {
  id: "8.7.7.3", level: 4, parent: "8.7.7",
  apqc: { pcf_id: 20917, name: "Install/configure/upgrade infrastructure components", definition: "Installing/configuring/upgrading all the components required for operational activities within IT infrastructure. Ensure that all components of an IT infrastructure are functioning properly and updated to latest version/technology." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("install", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_7_4: Element = {
  id: "8.7.7.4", level: 4, parent: "8.7.7",
  apqc: { pcf_id: 20918, name: "Maintain IT asset records", definition: "Maintaining the complete list of IT items or resources available with the organization with the details on date of purchase, licenses, deployment and SLAs." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_7_5: Element = {
  id: "8.7.7.5", level: 4, parent: "8.7.7",
  apqc: { pcf_id: 20919, name: "Administer IT licenses/user agreements", definition: "Administering and overseeing the terms and policies associated with licensing the IT intellectual property. Create and manage the policies and terms governing the possible granting of a license to any external agent. Demarcate a clear framework that governs the licensing of any patents or copyrights held by the organization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("agree", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_7_6: Element = {
  id: "8.7.7.6", level: 4, parent: "8.7.7",
  apqc: { pcf_id: 20920, name: "Provide IT infrastructure service and capabilities", definition: "Providing all the infrastructure services and capabilities required for operational activities within the IT function supporting overall business objectives." },
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
