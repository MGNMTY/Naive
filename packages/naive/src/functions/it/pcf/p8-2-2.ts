// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_2, E8_2_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20660, name: "Manage IT portfolio strategy"
// APQC PCF 8.0, element 20660, definition: "Strategy for systematic management of IT investments, projects, and activities. Analyze and examine the value of the IT portfolio and allocate resources based on business objectives."
export const e8_2_2: Element = {
  id: "8.2.2", level: 3, parent: E8_2,
  pcf_id: 20660,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20661, name: "Establish and validate IT value criteria"
// APQC PCF 8.0, element 20661, definition: "Create and certify the standards to determine the value of the investments, projects, and activities of IT function for the overall business objectives."
export const e8_2_2_1: Element = {
  id: "8.2.2.1", level: 4, parent: E8_2_2,
  pcf_id: 20661,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine the value of the investments , projects , and activities of IT function for the overall business objectives", DEFINITION_CUE, 0.93),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20662, name: "Determine IT portfolio investment balance"
// APQC PCF 8.0, element 20662, definition: "Determining the uninvested amount out of the total approved amount for overall IT management, IT investments, projects, and activities."
export const e8_2_2_2: Element = {
  id: "8.2.2.2", level: 4, parent: E8_2_2,
  pcf_id: 20662,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20663, name: "Evaluate proposed IT investment projects"
// APQC PCF 8.0, element 20663, definition: "Evaluating IT investment projects to achieve overall business objectives in regard to implementation, efficiency, and profitability."
export const e8_2_2_3: Element = {
  id: "8.2.2.3", level: 4, parent: E8_2_2,
  pcf_id: 20663,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve overall business objectives in regard to implementation", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20664, name: "Prioritize IT projects"
// APQC PCF 8.0, element 20664, definition: "Listing the IT projects in the order of most important to the least. Determining which of many IT projects are most important or critical to business operations."
export const e8_2_2_4: Element = {
  id: "8.2.2.4", level: 4, parent: E8_2_2,
  pcf_id: 20664,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prioritize", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20665, name: "Align IT resources to strategic priorities"
// APQC PCF 8.0, element 20665, definition: "Aligning physical IT resources like software, IT infrastructure, networks, and non- physical resources like technology expertise, to strategic objectives ranked by their importance in achieving the strategic goals."
export const e8_2_2_5: Element = {
  id: "8.2.2.5", level: 4, parent: E8_2_2,
  pcf_id: 20665,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20667, name: "Align IT portfolio to business objectives"
// APQC PCF 8.0, element 20667, definition: "Aligning IT investments, projects, and activities to achieve overall business objectives."
export const e8_2_2_6: Element = {
  id: "8.2.2.6", level: 4, parent: E8_2_2,
  pcf_id: 20667,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.4), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};
