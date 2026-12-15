// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e10_4_11: Element = {
  id: "10.4.11", level: 3, parent: "10.4",
  apqc: { pcf_id: 21583, name: "Perform waste and hazardous goods management", definition: "Planning and performing waste and hazardous goods management. In compliance with all legal, regulatory, and social/environmental requirements, plan, document, and conduct hazardous material handling, disposal, and reporting." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"10.4.9","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"13.9.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e10_4_11_1: Element = {
  id: "10.4.11.1", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12180, name: "Maintain material safety data sheets", definition: "Preparing material safety sheets. Capture material safety records to properly apply handling and disposal requirements." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e10_4_11_2: Element = {
  id: "10.4.11.2", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12181, name: "Maintain awareness of and communicate regulatory requirements", definition: "Understanding and communicating hazardous material regulatory requirements." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e10_4_11_3: Element = {
  id: "10.4.11.3", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12182, name: "Maintain hazardous material handling and disposal", definition: "Planning, overseeing, and tracking hazardous material handling and disposal." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e10_4_11_4: Element = {
  id: "10.4.11.4", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12183, name: "Manage compliance audits", definition: "Planning, supporting, and documenting hazardous material audits." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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

export const e10_4_11_5: Element = {
  id: "10.4.11.5", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12184, name: "Recognize need to disposition hazardous materials/waste", definition: "Identifying and establishing approaches to dispose of hazardous materials/waste." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.36), content: proposed("recognize", NAME_PARSE, null, ["grounded"]) },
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

export const e10_4_11_6: Element = {
  id: "10.4.11.6", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12185, name: "Determine disposition and associated processing", definition: "Evaluating hazardous materials and waste for appropriate disposition. Apply requirements and initiate disposition activities." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

export const e10_4_11_7: Element = {
  id: "10.4.11.7", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12186, name: "Manage disposition, disposal, reprocessing activities", definition: "Performing disposition, disposal, and reprocessing activities." },
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e10_4_11_8: Element = {
  id: "10.4.11.8", level: 4, parent: "10.4.11",
  apqc: { pcf_id: 12187, name: "Manage documentation and reporting", definition: "Documenting and reporting disposition, disposal, and reprocessing activities." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("documentate", NAME_PARSE, null, ["grounded"]) },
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
