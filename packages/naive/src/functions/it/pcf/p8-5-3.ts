// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e8_5_3: Element = {
  id: "8.5.3", level: 3, parent: "8.5",
  apqc: { pcf_id: 20799, name: "Develop and manage service/solution architecture", definition: "Creating the architecture for the IT services and solutions. Assess architecture and business constraints in order to understand integration requirements. Promote existing architecture. Manage exceptions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("understand integration requirements", DEFINITION_CUE, 0.78, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_5_3_1: Element = {
  id: "8.5.3.1", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20800, name: "Assess IT application and infrastructure architecture constraints", definition: "Assessing limitations in IT application and infrastructure architecture that may hinder expected performance." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_3_2: Element = {
  id: "8.5.3.2", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20801, name: "Assess business constraints on IT service/solution", definition: "Evaluate business limitations that may hinder IT service/solution performance." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_3_3: Element = {
  id: "8.5.3.3", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20802, name: "Determine IT component integration requirements", definition: "Determining the requirements to integrate IT components such as hardware, software, database, telecommunication, and network." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.49), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_3_4: Element = {
  id: "8.5.3.4", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20803, name: "Identify opportunities for IT component reuse", definition: "Identification of opportunities for reusing IT components so that they can be cost-effective and efficient." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_3_5: Element = {
  id: "8.5.3.5", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20804, name: "Promote adoption of existing service/solution architecture", definition: "Encouraging acceptance of existing IT service/solution architecture in the organization." },
  verb: { generic: hole("not derived yet"), content: proposed("promote", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_3_6: Element = {
  id: "8.5.3.6", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20805, name: "Develop and maintain service/solution architectures", definition: "Creating and maintaining a services and solutions architecture over a network that can be revised as needed or even eliminated in case of inefficiencies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_3_7: Element = {
  id: "8.5.3.7", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20806, name: "Assess IT service/solution architecture conformance", definition: "Assessing functional compliance of the IT service/solution architecture. Safeguard compliance with guidelines for the architecture." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.52), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e8_5_3_8: Element = {
  id: "8.5.3.8", level: 4, parent: "8.5.3",
  apqc: { pcf_id: 20807, name: "Manage architectural exceptions", definition: "Identifying and resolving any architectural exceptions. Address the internal inquiries related to architecture that cannot be addressed immediately. Research inquiries that require the need of exceptional methods." },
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
