// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_1_2: Element = {
  id: "1.1.2", level: 3, parent: "1.1",
  apqc: { pcf_id: 10018, name: "Survey market and determine customer needs and wants", definition: "Examining the market to identify customer required solutions. Assess the relevant market(s) to determine the products/services that are needed or wanted by customers. Carry out quantitative and qualitative analyses to capture and investigate products/services. Employ creative techniques that allow for a closer appreciation of the customer, and design relevant solutions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("survey", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify customer required solutions", DEFINITION_CUE, 0.93, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.7","kind":"input"},{"to":"1.2.8","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"2.2.2","kind":"input"},{"to":"2.2.3","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"3.1.2","kind":"input"},{"to":"3.2.1","kind":"input"},{"to":"3.2.3","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"5.3.1","kind":"input"},{"to":"8.5.1","kind":"input"},{"to":"8.7.1","kind":"input"},{"to":"1.2.3","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

export const e1_1_2_1: Element = {
  id: "1.1.2.1", level: 4, parent: "1.1.2",
  apqc: { pcf_id: 10028, name: "Conduct qualitative/quantitative research and assessments", definition: "Investigating key market features and customer characteristics, using qualitative and quantitative measures to capture relevant aspects. Distill key ingredients that allow the organization to Capture customer needs and wants [19946], and Assess customer needs and wants [19947]. Conduct standardized appraisals by defining selection parameters and setting quotas." },
  verb: { generic: hole("not derived yet"), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"qualitative"}, DEFINITION_CUE, 0.85, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to capture relevant aspects", DEFINITION_CUE, 0.9, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_1_2_2: Element = {
  id: "1.1.2.2", level: 4, parent: "1.1.2",
  apqc: { pcf_id: 19946, name: "Capture customer needs and wants", definition: "Identifying and collecting customers' wants and needs of a product and/or services from a marketing perspective. Identify which consumer needs are important and whether needs are being met by current products/services." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("capture", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_2_3: Element = {
  id: "1.1.2.3", level: 4, parent: "1.1.2",
  apqc: { pcf_id: 19947, name: "Assess customer needs and wants", definition: "Creating customer profiles to get a picture of customers and their needs. Identify particular groups of people/organizations that benefit from your product/services and then selling to them." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get a picture of customers and their needs", DEFINITION_CUE, 0.95, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
