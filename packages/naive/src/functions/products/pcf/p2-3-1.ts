// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e2_3_1: Element = {
  id: "2.3.1", level: 3, parent: "2.3",
  apqc: { pcf_id: 19993, name: "Design and prototype products and services", definition: "Sketching and standardizing product and service based on the market. Analyze the data market competitiveness and innovation attained for the product and service development." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":"3.2.3","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"3.3.9","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"2.3.2","kind":"input"},{"to":"3.2.1","kind":"input"},{"to":"3.3.4","kind":"input"},{"to":"13.2.1","kind":"input"},{"to":"2.1.2","kind":"input"},{"to":"2.1.4","kind":"input"},{"to":"1.4.1","kind":"input"},{"to":"1.4.2","kind":"input"},{"to":"2.1.3","kind":"input"},{"to":"3.3.3","kind":"input"},{"to":"8.5.1","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e2_3_1_1: Element = {
  id: "2.3.1.1", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10083, name: "Assign resources to product/service project", definition: "Allocating resources to the design, development, and evaluation of product/service concepts. Allocate funds, personnel, and time for developing the new and/or revised products/services. Begin to design the potential new product/service concepts that have been prioritized and selected for further development." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_1_1: Element = {
  id: "2.3.1.1.1", level: 5, parent: "2.3.1.1",
  apqc: { pcf_id: 19994, name: "Identify requirements for product/service design/development partners", definition: "Determining essential elements for collaborators involved in blueprint/development of product/service." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_2: Element = {
  id: "2.3.1.2", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10084, name: "Prepare high-level business case and technical assessment", definition: "Preparing a business-level business case and a technical feasibility assessment in order to move the product/service projects forward. Weigh the costs and benefits of designing, developing, and evaluating the shortlisted product/service concepts. Prepare a business case to justify the product/service projects. Conduct a technical appraisal to ensure that the organization has the technical know-how and resources to further develop these concepts." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("move the product / service projects forward", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

export const e2_3_1_3: Element = {
  id: "2.3.1.3", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10085, name: "Develop product/service design specifications", definition: "Creating design specifications. Create specifications for the design of new or revised product/service concepts as a measure to meet during development. Have the senior functional-level solutioning or design staff create a framework of compliance standards for these products/services." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_4: Element = {
  id: "2.3.1.4", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 16813, name: "Develop user experience design specifications", definition: "Determining the usability and user experience of products and the business impact it creates." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_5: Element = {
  id: "2.3.1.5", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 16817, name: "Provide warranty-related recommendations", definition: "Providing warranty plan and pricing specifications for recommendation." },
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_6: Element = {
  id: "2.3.1.6", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10086, name: "Document design specifications", definition: "Documenting requirements to meet in the design of new or revised products/services. Specify technical, quality, and costing requirements, as well as ergonomic, safety, and servicing requirements for such products/services. Ensure the information presented can be understood by the personnel executing the design and includes examples, anecdotal references, and illustrations." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("document", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_7: Element = {
  id: "2.3.1.7", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10087, name: "Conduct mandatory and elective external reviews", definition: "Conducting any mandatory and elective appraisals of the product/service design specifications in order to ensure compliance with external standards. Carry out external reviews of specifications created for the development of new product/service designs. Conduct mandatory appraisals such as legal and regulatory, as well as any optional assessments that, for instance, pitch the specifications against industrial benchmarks." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure compliance with external standards", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

export const e2_3_1_8: Element = {
  id: "2.3.1.8", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 19995, name: "Design products/services", definition: "Creating a sketch of the customer focused product/service in Develop and Manage Products and Services [10003]." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_8_1: Element = {
  id: "2.3.1.8.1", level: 5, parent: "2.3.1.8",
  apqc: { pcf_id: 16819, name: "Design for manufacturing", definition: "Carrying out the steps necessary to appropriately manufacture correct parts. This includes designing application, product hardware, mold, casting, mechanical, and electrical aspects of the product." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to appropriately manufacture correct parts", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};

export const e2_3_1_8_2: Element = {
  id: "2.3.1.8.2", level: 5, parent: "2.3.1.8",
  apqc: { pcf_id: 16820, name: "Design for product servicing", definition: "Creating product application service view to allow for product servicing and refurbishing." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_8_3: Element = {
  id: "2.3.1.8.3", level: 5, parent: "2.3.1.8",
  apqc: { pcf_id: 16821, name: "Design for re-manufacturing", definition: "Replacing core components and republishing." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_8_4: Element = {
  id: "2.3.1.8.4", level: 5, parent: "2.3.1.8",
  apqc: { pcf_id: 16822, name: "Review product troubleshooting methodology", definition: "Reviewing the design and approach for troubleshooting the product." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_8_5: Element = {
  id: "2.3.1.8.5", level: 5, parent: "2.3.1.8",
  apqc: { pcf_id: 16818, name: "Design and manage product data, design, and bill of materials", definition: "Designing the BOM-Bill of material, manufacturing BOM and Service BOMA bill of materials list for all the raw materials and components/parts used in the producing end product." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_8_6: Element = {
  id: "2.3.1.8.6", level: 5, parent: "2.3.1.8",
  apqc: { pcf_id: 16823, name: "Design for product upgrades", definition: "Designing hardware and software upgrade techniques." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_9: Element = {
  id: "2.3.1.9", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10088, name: "Build prototypes/proof of concepts", definition: "Building prototypes for shortlisted product/service concepts. Develop prototypes for those product/service concepts that have been identified for further development. Provide proof-of-concepts, and test any processes involved. Build prototypes in line with the design specifications already outlined. Enlist the solutioning and/or design staff." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("build", NAME_PARSE, null, ["grounded"]) },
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

export const e2_3_1_10: Element = {
  id: "2.3.1.10", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10098, name: "Develop and test prototype production and/or service delivery process", definition: "Creating the new manufacturing/delivery processes for the new products/services, and testing them to ensure proper functioning. Create the production/delivery process for the prototypes that have been built for the new products/services. Conduct trial-runs to test these processes and their integration with the organization's other processes." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure proper functioning", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

export const e2_3_1_11: Element = {
  id: "2.3.1.11", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10089, name: "Eliminate quality and reliability problems", definition: "Eliminating any problems relating to utility of the product/service over the course of its expected lifetime. Tweak the prototype in order to comply with the required quality and reliability standards. Further refine the prototype, so it may be subjected to testing." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("eliminate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"comply with the required quality","source":"APQC definition"}], DEFINITION_CUE, 0.93, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e2_3_1_12: Element = {
  id: "2.3.1.12", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10090, name: "Conduct in-house product/service testing and evaluate feasibility", definition: "Carrying out an in-house appraisal of the prototypes in order to validate design and feasibility. Test the product/service prototypes to confirm their compliance with design and usability standards. Corroborate the viability of the design, and validate the feasibility of their production. Identify any areas for improvement." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to confirm their compliance with design and usability standards", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

export const e2_3_1_13: Element = {
  id: "2.3.1.13", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10091, name: "Identify design/development performance indicators", definition: "Identifying performance parameters. Determine the parameters to measure performance of the design and development of the product/service concepts into prototypes." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to measure performance of the design and development of the product / service concepts into prototypes", DEFINITION_CUE, 0.96),
  arrows: hole("not derived yet"),
};

export const e2_3_1_14: Element = {
  id: "2.3.1.14", level: 4, parent: "2.3.1",
  apqc: { pcf_id: 10092, name: "Collaborate on design with suppliers and external partners", definition: "Interacting with suppliers and manufactures to determine design decisions. Collaborate with vendors, suppliers, contractors, and subcontractors to verify feasibility of co-producing the prototype's design. Ensure that efforts can be coordinated with other stakeholders in the organization's supply chain ecosystem at the time of manufacturing, producing, or packaging the finished product/service." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify feasibility of co - producing the prototype 's design", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};
