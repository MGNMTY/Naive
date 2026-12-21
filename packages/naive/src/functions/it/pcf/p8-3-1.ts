// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E2_1_4, E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E8_2_5, E8_3, E8_3_1, E8_3_1_10, E8_3_3, E8_3_8, E8_5_3, E8_5_5, E8_6_3, E8_6_5, E8_7_6, E8_7_7 } from "./handles.ts";
import { E9_8_2 } from "../../finance/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20707, name: "Develop IT compliance, risk, and security strategy"
// APQC PCF 8.0, element 20707, definition: "Ensuring that the organization effectively manages IT and cybersecurity risks by developing rules, standards, and strategies that safeguard the confidentiality, integrity, and availability of IT and OT assets. Establish compliance objectives, align with recognized cybersecurity frameworks, and integrate IT and OT risk management to create a unified approach."
export const e8_3_1: Element = {
  id: "8.3.1", level: 3, parent: E8_3,
  pcf_id: 20707,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create a unified approach", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E9_8_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E11_2_2,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 20708, name: "Determine and evaluate IT regulatory and audit requirements"
// APQC PCF 8.0, element 20708, definition: "Determining and evaluating IT regulatory and audit requirements. Train employees on regulatory and audit requirements. Records for the appropriate regulatory and audit agencies must be maintained and the new product process must be approved by the appropriate regulatory body before it is published to the organization."
export const e8_3_1_1: Element = {
  id: "8.3.1.1", level: 4, parent: E8_3_1,
  pcf_id: 20708,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20940, name: "Understand business unit risk tolerance"
// APQC PCF 8.0, element 20940, definition: "Understand the risk tolerance levels of individual business units, given risk-return trade-offs for one or more anticipated and predictable consequences."
export const e8_3_1_2: Element = {
  id: "8.3.1.2", level: 4, parent: E8_3_1,
  pcf_id: 20940,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20709, name: "Establish IT risk tolerance"
// APQC PCF 8.0, element 20709, definition: "Determine the specific maximum risk to take in quantitative terms for each relevant risk sub-category, including strategic, operational, financial, and compliance risks."
export const e8_3_1_3: Element = {
  id: "8.3.1.3", level: 4, parent: E8_3_1,
  pcf_id: 20709,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20710, name: "Establish risk ownership"
// APQC PCF 8.0, element 20710, definition: "Establish an individual or a group who is ultimately accountable for ensuring that IT risks are managed appropriately."
export const e8_3_1_4: Element = {
  id: "8.3.1.4", level: 4, parent: E8_3_1,
  pcf_id: 20710,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20711, name: "Establish and maintain risk management roles"
// APQC PCF 8.0, element 20711, definition: "Determine and maintain roles that are specialized in each risk areas and coordinating all risk management activities for IT function with due escalation structure."
export const e8_3_1_5: Element = {
  id: "8.3.1.5", level: 4, parent: E8_3_1,
  pcf_id: 20711,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20712, name: "Establish compliance objectives"
// APQC PCF 8.0, element 20712, definition: "Establishing compliance objectives which ensures that the organization has systems of internal controls that adequately measure and manage IT risk."
export const e8_3_1_6: Element = {
  id: "8.3.1.6", level: 4, parent: E8_3_1,
  pcf_id: 20712,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20941, name: "Identify systems to support compliance"
// APQC PCF 8.0, element 20941, definition: "Identifying and adopting information technology solutions to support changing regulatory compliance. Safeguard compliance and manage risk by outlining the risk policies and procedures."
export const e8_3_1_7: Element = {
  id: "8.3.1.7", level: 4, parent: E8_3_1,
  pcf_id: 20941,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support compliance", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20713, name: "Identify and evaluate IT risk"
// APQC PCF 8.0, element 20713, definition: "Developing a timely and continuous process to identify and evaluate activities that might hinder IT operations or an IT project's goals."
export const e8_3_1_8: Element = {
  id: "8.3.1.8", level: 4, parent: E8_3_1,
  pcf_id: 20713,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20714, name: "Evaluate IT-related risks resiliency"
// APQC PCF 8.0, element 20714, definition: "Assess IT-related risk resilience strategies to ensure that the organization effectively manages its risk."
export const e8_3_1_9: Element = {
  id: "8.3.1.9", level: 4, parent: E8_3_1,
  pcf_id: 20714,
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
  purpose: proposed("ensure that the organization effectively manages its risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20715, name: "Create IT risk mitigation strategies and approaches"
// APQC PCF 8.0, element 20715, definition: "Developing activities to improve performance opportunities and lessen threats in IT. Evolve strategies and policies to attain organizational objectives."
export const e8_3_1_10: Element = {
  id: "8.3.1.10", level: 4, parent: E8_3_1,
  pcf_id: 20715,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve performance opportunities and lessen threats in IT", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21695, name: "Align IT risk management with cybersecurity frameworks"
// APQC PCF 8.0, element 21695, definition: "Include alignment with established cybersecurity frameworks like NIST CSF, ISO 27001, and ENISA risk management guidelines."
export const e8_3_1_10_1: Element = {
  id: "8.3.1.10.1", level: 5, parent: E8_3_1_10,
  pcf_id: 21695,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21696, name: "Integrate IT and OT risk management strategies"
// APQC PCF 8.0, element 21696, definition: "Ensure risk management processes are extended to cover OT systems and environments."
export const e8_3_1_10_2: Element = {
  id: "8.3.1.10.2", level: 5, parent: E8_3_1_10,
  pcf_id: 21696,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("integrate", NAME_PARSE, null, ["grounded"]) },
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
