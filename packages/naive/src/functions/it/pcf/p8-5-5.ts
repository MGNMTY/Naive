// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e8_5_5: Element = {
  id: "8.5.5", level: 3, parent: "8.5",
  apqc: { pcf_id: 20817, name: "Perform service/solution maintenance and testing", definition: "Engaging in all aspects of service/solution maintenance and testing includes all preventative, routine, and corrective activates. Ensure that IT service/solution are functioning properly and regulations where applicable." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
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

export const e8_5_5_1: Element = {
  id: "8.5.5.1", level: 4, parent: "8.5.5",
  apqc: { pcf_id: 20818, name: "Execute IT service/solution maintenance lifecycle", definition: "Executing IT service/solution maintenance lifecycle in order to reduce maintenance costs and increase reliability of IT infrastructure concerning service/solution related problems." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("reduce maintenance costs", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_5_5_1_1: Element = {
  id: "8.5.5.1.1", level: 5, parent: "8.5.5.1",
  apqc: { pcf_id: 20819, name: "Assess IT remediation", definition: "Evaluate plans to address information technology environmental adulteration for rectification efforts." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to address information technology environmental adulteration for rectification efforts", DEFINITION_CUE, 0.84, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_5_5_1_2: Element = {
  id: "8.5.5.1.2", level: 5, parent: "8.5.5.1",
  apqc: { pcf_id: 20820, name: "Modify service/solution design", definition: "Redesign the roadmap to seek solution or service with an overall process flow and impact timeframe." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("modify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to seek solution or service with an overall process flow and impact timeframe", DEFINITION_CUE, 0.83, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_5_5_1_3: Element = {
  id: "8.5.5.1.3", level: 5, parent: "8.5.5.1",
  apqc: { pcf_id: 20821, name: "Perform IT service/solution remediation", definition: "Administering the efforts and activities for IT service/solution remediation. This process element requires the organization to create plans for corrective action in collaboration with government agencies and pertinent professional services agencies which specialize in remediation efforts relevant to the organization's service/solution. Additionally, the organization needs to consult experts to validate the plan, determine resources allocation, resolve any legal concerns, and formulate a company- wide policy for IT service/solution remediation." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("remediate", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_5_1_4: Element = {
  id: "8.5.5.1.4", level: 5, parent: "8.5.5.1",
  apqc: { pcf_id: 20822, name: "Manage service/solution operations", definition: "Understanding customer requirements. Managing services/solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Confirm the customer experience post- sale. Evaluate the performance of service/solution. Communicate the results to the management." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_5_1_5: Element = {
  id: "8.5.5.1.5", level: 5, parent: "8.5.5.1",
  apqc: { pcf_id: 20823, name: "Prepare fixed/enhanced service/solution packaging", definition: "Developing packaging for fixed/enhanced service/solution based on the standalone or bundled offerings to be used by the organization." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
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
