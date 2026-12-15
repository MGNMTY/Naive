// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e2_2_3: Element = {
  id: "2.2.3", level: 3, parent: "2.2",
  apqc: { pcf_id: 19990, name: "Define product/service development requirements", definition: "Encompassing the identification and capture of new product/service requirements or potential improvements to current products/services. Collaborating with members of the supply chain to ensure the feasibility of what is being defined in the requirements. For example, a product with manufacturing requirements that supply chain cannot currently fulfill requires a corporate decision to either upgrade manufacturing capabilities or abandon the new product. Enterprise-level effects and needs must be considered. Depending on the nature of the final product or service, these requirements are often defined as a set of abilities, such as availability or reliability, that influence product development decisions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the feasibility of what is being defined in the requirements", DEFINITION_CUE, 0.91, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.2.3","kind":"input"},{"to":"9.4.1","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"13.2.1","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"8.5.1","kind":"input"},{"to":"9.1.2","kind":"input"},{"to":"13.8.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e2_2_3_1: Element = {
  id: "2.2.3.1", level: 4, parent: "2.2.3",
  apqc: { pcf_id: 11331, name: "Define product/service requirements", definition: "Determining requirements related to the creation of the product/service. Explain potential achievements that could be made." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_1_1: Element = {
  id: "2.2.3.1.1", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 19991, name: "Define basic functional requirements", definition: "Determining the operations of functions related to the product/service in the marketing environment." },
  verb: { generic: hole("not derived yet"), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_1_2: Element = {
  id: "2.2.3.1.2", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 16808, name: "Derive interoperability requirements for products and services", definition: "Determining the ability of products and services to work together, exchange and use information in a multi-vendor, multi-network, and multi-service environment." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_1_3: Element = {
  id: "2.2.3.1.3", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 16809, name: "Derive safety requirements for products and services", definition: "Developing safety requirements in line with environmental safety, occupational health and safety, and community health and safety guidelines." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"environmental safety","source":"APQC definition"}], DEFINITION_CUE, 0.99, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e2_2_3_1_4: Element = {
  id: "2.2.3.1.4", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 16810, name: "Derive security requirements for products and services", definition: "Implementing security requirements through authentication and encryption of CE device data stream. Utilize security measures such as cryptographic protocols and hardware security (smart cards)." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"authentication"}, DEFINITION_CUE, 0.95, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e2_2_3_1_5: Element = {
  id: "2.2.3.1.5", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 16811, name: "Derive regulatory compliance requirements", definition: "Meeting regulatory requirements set forth by such directives as RoHS, WEEE, ELV, and REACH." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_1_6: Element = {
  id: "2.2.3.1.6", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 16812, name: "Derive requirements from industry standards", definition: "Complying with consumer electronic industry standards developed by the Consumer Technology Association (CTA)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_1_7: Element = {
  id: "2.2.3.1.7", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 19992, name: "Develop user experience requirements", definition: "Identifying and creating steps and tools to develop the user experience." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_1_8: Element = {
  id: "2.2.3.1.8", level: 5, parent: "2.2.3.1",
  apqc: { pcf_id: 16814, name: "Derive ‘services-as-a-product’ offering", definition: "Productizing the service by defining the scope of the service/cost. Target market for the service and make the service more tangible." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_2: Element = {
  id: "2.2.3.2", level: 4, parent: "2.2.3",
  apqc: { pcf_id: 16815, name: "Define post launch support model", definition: "Defining SLAs (Service Level Agreement) and service level KPIs (Key Performance Indicator)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_3_3: Element = {
  id: "2.2.3.3", level: 4, parent: "2.2.3",
  apqc: { pcf_id: 17389, name: "Identify product/service bundling opportunities", definition: "Establishing areas of growth and further development of product/service mix, customization, market based changes, etc., to further demonstrate value to the customer in the competition." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.48), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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
