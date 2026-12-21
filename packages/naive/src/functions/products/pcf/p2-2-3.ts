// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { E2_2, E2_2_3, E2_2_3_1 } from "./handles.ts";
import { E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E9_1_2, E9_4_1 } from "../../finance/pcf/handles.ts";
import { E13_2_1, E13_2_3, E13_4_1, E13_8_2 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 19990, name: "Define product/service development requirements"
// APQC PCF 8.0, element 19990, definition: "Encompassing the identification and capture of new product/service requirements or potential improvements to current products/services. Collaborating with members of the supply chain to ensure the feasibility of what is being defined in the requirements. For example, a product with manufacturing requirements that supply chain cannot currently fulfill requires a corporate decision to either upgrade manufacturing capabilities or abandon the new product. Enterprise-level effects and needs must be considered. Depending on the nature of the final product or service, these requirements are often defined as a set of abilities, such as availability or reliability, that influence product development decisions."
export const e2_2_3: Element = {
  id: "2.2.3", level: 3, parent: E2_2,
  pcf_id: 19990,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the feasibility of what is being defined in the requirements", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E13_2_3,"kind":"input"},{"to":E9_4_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11331, name: "Define product/service requirements"
// APQC PCF 8.0, element 11331, definition: "Determining requirements related to the creation of the product/service. Explain potential achievements that could be made."
export const e2_2_3_1: Element = {
  id: "2.2.3.1", level: 4, parent: E2_2_3,
  pcf_id: 11331,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 19991, name: "Define basic functional requirements"
// APQC PCF 8.0, element 19991, definition: "Determining the operations of functions related to the product/service in the marketing environment."
export const e2_2_3_1_1: Element = {
  id: "2.2.3.1.1", level: 5, parent: E2_2_3_1,
  pcf_id: 19991,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16808, name: "Derive interoperability requirements for products and services"
// APQC PCF 8.0, element 16808, definition: "Determining the ability of products and services to work together, exchange and use information in a multi-vendor, multi-network, and multi-service environment."
export const e2_2_3_1_2: Element = {
  id: "2.2.3.1.2", level: 5, parent: E2_2_3_1,
  pcf_id: 16808,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16809, name: "Derive safety requirements for products and services"
// APQC PCF 8.0, element 16809, definition: "Developing safety requirements in line with environmental safety, occupational health and safety, and community health and safety guidelines."
export const e2_2_3_1_3: Element = {
  id: "2.2.3.1.3", level: 5, parent: E2_2_3_1,
  pcf_id: 16809,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":owed("environmental-safety", "control", "a phrase of APQC's definition, not a control", "environmental safety"),"source":"APQC definition"}], DEFINITION_CUE, 0.99, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16810, name: "Derive security requirements for products and services"
// APQC PCF 8.0, element 16810, definition: "Implementing security requirements through authentication and encryption of CE device data stream. Utilize security measures such as cryptographic protocols and hardware security (smart cards)."
export const e2_2_3_1_4: Element = {
  id: "2.2.3.1.4", level: 5, parent: E2_2_3_1,
  pcf_id: 16810,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("authentication", "role", "a phrase of APQC's definition, not a role", "authentication"),"place":"inside"}, DEFINITION_CUE, 0.95, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16811, name: "Derive regulatory compliance requirements"
// APQC PCF 8.0, element 16811, definition: "Meeting regulatory requirements set forth by such directives as RoHS, WEEE, ELV, and REACH."
export const e2_2_3_1_5: Element = {
  id: "2.2.3.1.5", level: 5, parent: E2_2_3_1,
  pcf_id: 16811,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16812, name: "Derive requirements from industry standards"
// APQC PCF 8.0, element 16812, definition: "Complying with consumer electronic industry standards developed by the Consumer Technology Association (CTA)."
export const e2_2_3_1_6: Element = {
  id: "2.2.3.1.6", level: 5, parent: E2_2_3_1,
  pcf_id: 16812,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 19992, name: "Develop user experience requirements"
// APQC PCF 8.0, element 19992, definition: "Identifying and creating steps and tools to develop the user experience."
export const e2_2_3_1_7: Element = {
  id: "2.2.3.1.7", level: 5, parent: E2_2_3_1,
  pcf_id: 19992,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16814, name: "Derive ‘services-as-a-product’ offering"
// APQC PCF 8.0, element 16814, definition: "Productizing the service by defining the scope of the service/cost. Target market for the service and make the service more tangible."
export const e2_2_3_1_8: Element = {
  id: "2.2.3.1.8", level: 5, parent: E2_2_3_1,
  pcf_id: 16814,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16815, name: "Define post launch support model"
// APQC PCF 8.0, element 16815, definition: "Defining SLAs (Service Level Agreement) and service level KPIs (Key Performance Indicator)."
export const e2_2_3_2: Element = {
  id: "2.2.3.2", level: 4, parent: E2_2_3,
  pcf_id: 16815,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 17389, name: "Identify product/service bundling opportunities"
// APQC PCF 8.0, element 17389, definition: "Establishing areas of growth and further development of product/service mix, customization, market based changes, etc., to further demonstrate value to the customer in the competition."
export const e2_2_3_3: Element = {
  id: "2.2.3.3", level: 4, parent: E2_2_3,
  pcf_id: 17389,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.48), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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
