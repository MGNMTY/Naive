// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1, E1_1_2, E1_2_3, E1_2_7, E1_2_8 } from "./handles.ts";
import { E2_1_1, E2_2_2, E2_2_3, E2_3_1 } from "../../products/pcf/handles.ts";
import { E3_1_2, E3_2_1, E3_2_3, E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E8_5_1, E8_7_1 } from "../../it/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 10018, name: "Survey market and determine customer needs and wants"
// APQC PCF 8.0, element 10018, definition: "Examining the market to identify customer required solutions. Assess the relevant market(s) to determine the products/services that are needed or wanted by customers. Carry out quantitative and qualitative analyses to capture and investigate products/services. Employ creative techniques that allow for a closer appreciation of the customer, and design relevant solutions."
export const e1_1_2: Element = {
  id: "1.1.2", level: 3, parent: E1_1,
  pcf_id: 10018,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("survey", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify customer required solutions", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: proposed([{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10028, name: "Conduct qualitative/quantitative research and assessments"
// APQC PCF 8.0, element 10028, definition: "Investigating key market features and customer characteristics, using qualitative and quantitative measures to capture relevant aspects. Distill key ingredients that allow the organization to Capture customer needs and wants [19946], and Assess customer needs and wants [19947]. Conduct standardized appraisals by defining selection parameters and setting quotas."
export const e1_1_2_1: Element = {
  id: "1.1.2.1", level: 4, parent: E1_1_2,
  pcf_id: 10028,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("qualitative", "role", "a phrase of APQC's definition, not a role", "qualitative"),"place":"inside"}, DEFINITION_CUE, 0.85, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to capture relevant aspects", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19946, name: "Capture customer needs and wants"
// APQC PCF 8.0, element 19946, definition: "Identifying and collecting customers' wants and needs of a product and/or services from a marketing perspective. Identify which consumer needs are important and whether needs are being met by current products/services."
export const e1_1_2_2: Element = {
  id: "1.1.2.2", level: 4, parent: E1_1_2,
  pcf_id: 19946,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("capture", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 19947, name: "Assess customer needs and wants"
// APQC PCF 8.0, element 19947, definition: "Creating customer profiles to get a picture of customers and their needs. Identify particular groups of people/organizations that benefit from your product/services and then selling to them."
export const e1_1_2_3: Element = {
  id: "1.1.2.3", level: 4, parent: E1_1_2,
  pcf_id: 19947,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get a picture of customers and their needs", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};
