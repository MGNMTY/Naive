// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E11_1_1, E11_1_2, E11_1_3, E11_2_1, E11_3_1, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E13_1_5, E13_4_1, E13_8_10, E13_8_11, E13_9, E13_9_1, E13_10_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11180, name: "Determine environmental health and safety impacts"
// APQC PCF 8.0, element 11180, definition: "Determining the impact of EHS offering--and the procedures it employs to process them--on the environment at large, as well as the health and safety of employees. Evaluate the environmental impact of the organization's products, services, and operations. Conduct health, safety, and environmental audits."
export const e13_9_1: Element = {
  id: "13.9.1", level: 3, parent: E13_9,
  pcf_id: 11180,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E13_10_1,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11186, name: "Evaluate environmental impact of products, services, and operations"
// APQC PCF 8.0, element 11186, definition: "Evaluating the impact of offerings and the auxiliary operations required to process them on the immediate ecosystem and the environment at large. Study the lifecycle of the products/services offered by the organization. Estimate any affect on the environment through metrics such as a calculation of carbon footprint."
export const e13_9_1_1: Element = {
  id: "13.9.1.1", level: 4, parent: E13_9_1,
  pcf_id: 11186,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11187, name: "Conduct health and safety and environmental audits"
// APQC PCF 8.0, element 11187, definition: "Conducting an inspection to verify that the organization adequately complies with the environmental, health, and safety standards. Audit procedures and records regarding responsibility for the environment, health, and safety."
export const e13_9_1_2: Element = {
  id: "13.9.1.2", level: 4, parent: E13_9_1,
  pcf_id: 11187,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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
