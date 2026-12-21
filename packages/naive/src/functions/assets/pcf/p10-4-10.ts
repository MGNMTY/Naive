// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { E10_4, E10_4_10 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21582, name: "Perform abandonment"
// APQC PCF 8.0, element 21582, definition: "Planning and performing abandonment activities. Whether facilities or equipment, ensure assets to be abandoned are safe, secure, and meet all legal, regulatory, and social/environmental responsibilities."
export const e10_4_10: Element = {
  id: "10.4.10", level: 3, parent: E10_4,
  pcf_id: 21582,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("abandon", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 13131, name: "Demolish and secure"
// APQC PCF 8.0, element 13131, definition: "Demolishing and securing asset and resulting parts/debris."
export const e10_4_10_1: Element = {
  id: "10.4.10.1", level: 4, parent: E10_4_10,
  pcf_id: 13131,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("demolish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 13132, name: "Restore site"
// APQC PCF 8.0, element 13132, definition: "Performing remediation or restoration activities."
export const e10_4_10_2: Element = {
  id: "10.4.10.2", level: 4, parent: E10_4_10,
  pcf_id: 13132,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("restore", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 19465, name: "Monitor site for duration of time required by regulators"
// APQC PCF 8.0, element 19465, definition: "Managing and reporting site status. Align efforts to all legal, regulatory and social/environmental responsibilities."
export const e10_4_10_3: Element = {
  id: "10.4.10.3", level: 4, parent: E10_4_10,
  pcf_id: 19465,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 13133, name: "Prepare handover to new operator or landowner"
// APQC PCF 8.0, element 13133, definition: "Supporting handover to new operator or landowner. Include proper documentation on asset history and current state to enable orderly transition."
export const e10_4_10_4: Element = {
  id: "10.4.10.4", level: 4, parent: E10_4_10,
  pcf_id: 13133,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("enable orderly transition", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
