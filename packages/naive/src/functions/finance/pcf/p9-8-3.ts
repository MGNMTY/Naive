// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3_1, E8_3_3 } from "../../it/pcf/handles.ts";
import { E9_8, E9_8_3 } from "./handles.ts";
import { E11_1_2, E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E13_6_6, E13_7_3, E13_8_6, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10764, name: "Report on internal controls compliance"
// APQC PCF 8.0, element 10764, definition: "Reporting on internal controls compliance to the appropriate authority, including IT regulations and pertinent data."
export const e9_8_3: Element = {
  id: "9.8.3", level: 3, parent: E9_8,
  pcf_id: 10764,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10923, name: "Report to external auditors"
// APQC PCF 8.0, element 10923, definition: "Reporting to external auditors. This process requires the organization to report to external auditors about the regulations for any critical data that the organization is holding."
export const e9_8_3_1: Element = {
  id: "9.8.3.1", level: 4, parent: E9_8_3,
  pcf_id: 10923,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10924, name: "Report to regulators, share-/debt-holders, securities exchanges, etc."
// APQC PCF 8.0, element 10924, definition: "Reporting to regulators, shareholders, debt holders, securities exchanges, etc. about IT regulations and pertinent data."
export const e9_8_3_2: Element = {
  id: "9.8.3.2", level: 4, parent: E9_8_3,
  pcf_id: 10924,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10925, name: "Report to third parties"
// APQC PCF 8.0, element 10925, definition: "Reporting to suppliers, customers, and partners that are doing business with the company about IT regulations and pertinent data."
export const e9_8_3_3: Element = {
  id: "9.8.3.3", level: 4, parent: E9_8_3,
  pcf_id: 10925,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10926, name: "Report to internal management"
// APQC PCF 8.0, element 10926, definition: "Reporting to internal management (all employees, directors, and management) about IT regulations and pertinent data."
export const e9_8_3_4: Element = {
  id: "9.8.3.4", level: 4, parent: E9_8_3,
  pcf_id: 10926,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
