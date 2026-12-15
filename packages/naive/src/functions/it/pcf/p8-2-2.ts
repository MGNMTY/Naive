// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e8_2_2: Element = {
  id: "8.2.2", level: 3, parent: "8.2",
  apqc: { pcf_id: 20660, name: "Manage IT portfolio strategy", definition: "Strategy for systematic management of IT investments, projects, and activities. Analyze and examine the value of the IT portfolio and allocate resources based on business objectives." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_2_1: Element = {
  id: "8.2.2.1", level: 4, parent: "8.2.2",
  apqc: { pcf_id: 20661, name: "Establish and validate IT value criteria", definition: "Create and certify the standards to determine the value of the investments, projects, and activities of IT function for the overall business objectives." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine the value of the investments , projects , and activities of IT function for the overall business objectives", DEFINITION_CUE, 0.93),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_2_2: Element = {
  id: "8.2.2.2", level: 4, parent: "8.2.2",
  apqc: { pcf_id: 20662, name: "Determine IT portfolio investment balance", definition: "Determining the uninvested amount out of the total approved amount for overall IT management, IT investments, projects, and activities." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_2_3: Element = {
  id: "8.2.2.3", level: 4, parent: "8.2.2",
  apqc: { pcf_id: 20663, name: "Evaluate proposed IT investment projects", definition: "Evaluating IT investment projects to achieve overall business objectives in regard to implementation, efficiency, and profitability." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve overall business objectives in regard to implementation", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_2_4: Element = {
  id: "8.2.2.4", level: 4, parent: "8.2.2",
  apqc: { pcf_id: 20664, name: "Prioritize IT projects", definition: "Listing the IT projects in the order of most important to the least. Determining which of many IT projects are most important or critical to business operations." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prioritize", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_2_5: Element = {
  id: "8.2.2.5", level: 4, parent: "8.2.2",
  apqc: { pcf_id: 20665, name: "Align IT resources to strategic priorities", definition: "Aligning physical IT resources like software, IT infrastructure, networks, and non- physical resources like technology expertise, to strategic objectives ranked by their importance in achieving the strategic goals." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_2_6: Element = {
  id: "8.2.2.6", level: 4, parent: "8.2.2",
  apqc: { pcf_id: 20667, name: "Align IT portfolio to business objectives", definition: "Aligning IT investments, projects, and activities to achieve overall business objectives." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.4), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
