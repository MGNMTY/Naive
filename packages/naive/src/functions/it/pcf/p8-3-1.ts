// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_3_1: Element = {
  id: "8.3.1", level: 3, parent: "8.3",
  apqc: { pcf_id: 20707, name: "Develop IT compliance, risk, and security strategy", definition: "Ensuring that the organization effectively manages IT and cybersecurity risks by developing rules, standards, and strategies that safeguard the confidentiality, integrity, and availability of IT and OT assets. Establish compliance objectives, align with recognized cybersecurity frameworks, and integrate IT and OT risk management to create a unified approach." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create a unified approach", DEFINITION_CUE, 0.88, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"2.1.4","kind":"control"},{"to":"5.3.3","kind":"control"},{"to":"8.3.3","kind":"control"},{"to":"8.3.8","kind":"control"},{"to":"8.5.3","kind":"control"},{"to":"9.8.2","kind":"control"},{"to":"2.3.3","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"8.2.5","kind":"control"},{"to":"8.5.5","kind":"control"},{"to":"8.6.3","kind":"control"},{"to":"8.6.5","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"8.7.7","kind":"control"},{"to":"11.2.2","kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

export const e8_3_1_1: Element = {
  id: "8.3.1.1", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20708, name: "Determine and evaluate IT regulatory and audit requirements", definition: "Determining and evaluating IT regulatory and audit requirements. Train employees on regulatory and audit requirements. Records for the appropriate regulatory and audit agencies must be maintained and the new product process must be approved by the appropriate regulatory body before it is published to the organization." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_2: Element = {
  id: "8.3.1.2", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20940, name: "Understand business unit risk tolerance", definition: "Understand the risk tolerance levels of individual business units, given risk-return trade-offs for one or more anticipated and predictable consequences." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_3: Element = {
  id: "8.3.1.3", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20709, name: "Establish IT risk tolerance", definition: "Determine the specific maximum risk to take in quantitative terms for each relevant risk sub-category, including strategic, operational, financial, and compliance risks." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_4: Element = {
  id: "8.3.1.4", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20710, name: "Establish risk ownership", definition: "Establish an individual or a group who is ultimately accountable for ensuring that IT risks are managed appropriately." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_5: Element = {
  id: "8.3.1.5", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20711, name: "Establish and maintain risk management roles", definition: "Determine and maintain roles that are specialized in each risk areas and coordinating all risk management activities for IT function with due escalation structure." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_6: Element = {
  id: "8.3.1.6", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20712, name: "Establish compliance objectives", definition: "Establishing compliance objectives which ensures that the organization has systems of internal controls that adequately measure and manage IT risk." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_7: Element = {
  id: "8.3.1.7", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20941, name: "Identify systems to support compliance", definition: "Identifying and adopting information technology solutions to support changing regulatory compliance. Safeguard compliance and manage risk by outlining the risk policies and procedures." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support compliance", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_1_8: Element = {
  id: "8.3.1.8", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20713, name: "Identify and evaluate IT risk", definition: "Developing a timely and continuous process to identify and evaluate activities that might hinder IT operations or an IT project's goals." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_9: Element = {
  id: "8.3.1.9", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20714, name: "Evaluate IT-related risks resiliency", definition: "Assess IT-related risk resilience strategies to ensure that the organization effectively manages its risk." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the organization effectively manages its risk", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_1_10: Element = {
  id: "8.3.1.10", level: 4, parent: "8.3.1",
  apqc: { pcf_id: 20715, name: "Create IT risk mitigation strategies and approaches", definition: "Developing activities to improve performance opportunities and lessen threats in IT. Evolve strategies and policies to attain organizational objectives." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve performance opportunities and lessen threats in IT", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_1_10_1: Element = {
  id: "8.3.1.10.1", level: 5, parent: "8.3.1.10",
  apqc: { pcf_id: 21695, name: "Align IT risk management with cybersecurity frameworks", definition: "Include alignment with established cybersecurity frameworks like NIST CSF, ISO 27001, and ENISA risk management guidelines." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_1_10_2: Element = {
  id: "8.3.1.10.2", level: 5, parent: "8.3.1.10",
  apqc: { pcf_id: 21696, name: "Integrate IT and OT risk management strategies", definition: "Ensure risk management processes are extended to cover OT systems and environments." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("integrate", NAME_PARSE, null, ["grounded"]) },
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
