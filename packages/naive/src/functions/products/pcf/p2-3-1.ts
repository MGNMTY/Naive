// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1_1, E2_1_2, E2_1_3, E2_1_4, E2_3, E2_3_1, E2_3_1_1, E2_3_1_8, E2_3_2 } from "./handles.ts";
import { E13_2_1 } from "../../capabilities/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E3_2_1, E3_2_3, E3_3_3, E3_3_4, E3_3_8, E3_3_9 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_4_1, E1_4_2 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { StakeholderProfile, WarrantyPolicy, WorkItem } from "../../metamodel/owed-records.ts";
import { DeliveryProcessTrialRequest, ProjectAndTeamRequest, SupplierCollaborationRequest } from "../../metamodel/owed-requests.ts";
import { ProductsAgent } from "../../metamodel/owed-roles.ts";
import { BugReported, BugTriageDue, CapabilityRequirementsAccepted } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingDesignSystem } from "../../../records/types/marketing-design-system.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 19993, name: "Design and prototype products and services"
// APQC PCF 8.0, element 19993, definition: "Sketching and standardizing product and service based on the market. Analyze the data market competitiveness and innovation attained for the product and service development."
export const e2_3_1: Element = {
  id: "2.3.1", level: 3, parent: E2_3,
  pcf_id: 19993,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: WorkItem, type: "stored", place: "inside" },
    { record: Bug, type: "stored", place: "inside" },
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: ProjectAndTeamRequest, type: "stored", place: "inside" },
    { record: DeliveryProcessTrialRequest, type: "stored", place: "inside" },
    { record: SupplierCollaborationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: WorkItem, place: "inside" },
    { record: Bug, place: "inside" },
    { record: WarrantyPolicy, place: "inside" },
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: MarketingDesignSystem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Requirement, source: E2 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityRequirementsAccepted },
    { kind: "event", ref: BugReported },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_2_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_3_9,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_3_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_3_4,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E2_1_2,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E1_4_1,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E2_1_3,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E8_5_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10083, name: "Assign resources to product/service project"
// APQC PCF 8.0, element 10083, definition: "Allocating resources to the design, development, and evaluation of product/service concepts. Allocate funds, personnel, and time for developing the new and/or revised products/services. Begin to design the potential new product/service concepts that have been prioritized and selected for further development."
export const e2_3_1_1: Element = {
  id: "2.3.1.1", level: 4, parent: E2_3_1,
  pcf_id: 10083,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkItem, type: "stored", place: "inside" },
    { record: ProjectAndTeamRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19994, name: "Identify requirements for product/service design/development partners"
// APQC PCF 8.0, element 19994, definition: "Determining essential elements for collaborators involved in blueprint/development of product/service."
export const e2_3_1_1_1: Element = {
  id: "2.3.1.1.1", level: 5, parent: E2_3_1_1,
  pcf_id: 19994,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProjectAndTeamRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10084, name: "Prepare high-level business case and technical assessment"
// APQC PCF 8.0, element 10084, definition: "Preparing a business-level business case and a technical feasibility assessment in order to move the product/service projects forward. Weigh the costs and benefits of designing, developing, and evaluating the shortlisted product/service concepts. Prepare a business case to justify the product/service projects. Conduct a technical appraisal to ensure that the organization has the technical know-how and resources to further develop these concepts."
export const e2_3_1_2: Element = {
  id: "2.3.1.2", level: 4, parent: E2_3_1,
  pcf_id: 10084,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("move the product / service projects forward", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10085, name: "Develop product/service design specifications"
// APQC PCF 8.0, element 10085, definition: "Creating design specifications. Create specifications for the design of new or revised product/service concepts as a measure to meet during development. Have the senior functional-level solutioning or design staff create a framework of compliance standards for these products/services."
export const e2_3_1_3: Element = {
  id: "2.3.1.3", level: 4, parent: E2_3_1,
  pcf_id: 10085,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Requirement, source: E2_3_1 },
    { ref: DecisionRights, source: E2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16813, name: "Develop user experience design specifications"
// APQC PCF 8.0, element 16813, definition: "Determining the usability and user experience of products and the business impact it creates."
export const e2_3_1_4: Element = {
  id: "2.3.1.4", level: 4, parent: E2_3_1,
  pcf_id: 16813,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: MarketingDesignSystem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Requirement, source: E2_3_1 },
    { ref: DecisionRights, source: E2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16817, name: "Provide warranty-related recommendations"
// APQC PCF 8.0, element 16817, definition: "Providing warranty plan and pricing specifications for recommendation."
export const e2_3_1_5: Element = {
  id: "2.3.1.5", level: 4, parent: E2_3_1,
  pcf_id: 16817,
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10086, name: "Document design specifications"
// APQC PCF 8.0, element 10086, definition: "Documenting requirements to meet in the design of new or revised products/services. Specify technical, quality, and costing requirements, as well as ergonomic, safety, and servicing requirements for such products/services. Ensure the information presented can be understood by the personnel executing the design and includes examples, anecdotal references, and illustrations."
export const e2_3_1_6: Element = {
  id: "2.3.1.6", level: 4, parent: E2_3_1,
  pcf_id: 10086,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("document", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10087, name: "Conduct mandatory and elective external reviews"
// APQC PCF 8.0, element 10087, definition: "Conducting any mandatory and elective appraisals of the product/service design specifications in order to ensure compliance with external standards. Carry out external reviews of specifications created for the development of new product/service designs. Conduct mandatory appraisals such as legal and regulatory, as well as any optional assessments that, for instance, pitch the specifications against industrial benchmarks."
export const e2_3_1_7: Element = {
  id: "2.3.1.7", level: 4, parent: E2_3_1,
  pcf_id: 10087,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure compliance with external standards", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19995, name: "Design products/services"
// APQC PCF 8.0, element 19995, definition: "Creating a sketch of the customer focused product/service in Develop and Manage Products and Services [10003]."
export const e2_3_1_8: Element = {
  id: "2.3.1.8", level: 4, parent: E2_3_1,
  pcf_id: 19995,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16819, name: "Design for manufacturing"
// APQC PCF 8.0, element 16819, definition: "Carrying out the steps necessary to appropriately manufacture correct parts. This includes designing application, product hardware, mold, casting, mechanical, and electrical aspects of the product."
export const e2_3_1_8_1: Element = {
  id: "2.3.1.8.1", level: 5, parent: E2_3_1_8,
  pcf_id: 16819,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to appropriately manufacture correct parts", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16820, name: "Design for product servicing"
// APQC PCF 8.0, element 16820, definition: "Creating product application service view to allow for product servicing and refurbishing."
export const e2_3_1_8_2: Element = {
  id: "2.3.1.8.2", level: 5, parent: E2_3_1_8,
  pcf_id: 16820,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16821, name: "Design for re-manufacturing"
// APQC PCF 8.0, element 16821, definition: "Replacing core components and republishing."
export const e2_3_1_8_3: Element = {
  id: "2.3.1.8.3", level: 5, parent: E2_3_1_8,
  pcf_id: 16821,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16822, name: "Review product troubleshooting methodology"
// APQC PCF 8.0, element 16822, definition: "Reviewing the design and approach for troubleshooting the product."
export const e2_3_1_8_4: Element = {
  id: "2.3.1.8.4", level: 5, parent: E2_3_1_8,
  pcf_id: 16822,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16818, name: "Design and manage product data, design, and bill of materials"
// APQC PCF 8.0, element 16818, definition: "Designing the BOM-Bill of material, manufacturing BOM and Service BOMA bill of materials list for all the raw materials and components/parts used in the producing end product."
export const e2_3_1_8_5: Element = {
  id: "2.3.1.8.5", level: 5, parent: E2_3_1_8,
  pcf_id: 16818,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16823, name: "Design for product upgrades"
// APQC PCF 8.0, element 16823, definition: "Designing hardware and software upgrade techniques."
export const e2_3_1_8_6: Element = {
  id: "2.3.1.8.6", level: 5, parent: E2_3_1_8,
  pcf_id: 16823,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10088, name: "Build prototypes/proof of concepts"
// APQC PCF 8.0, element 10088, definition: "Building prototypes for shortlisted product/service concepts. Develop prototypes for those product/service concepts that have been identified for further development. Provide proof-of-concepts, and test any processes involved. Build prototypes in line with the design specifications already outlined. Enlist the solutioning and/or design staff."
export const e2_3_1_9: Element = {
  id: "2.3.1.9", level: 4, parent: E2_3_1,
  pcf_id: 10088,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("build", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkItem, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10098, name: "Develop and test prototype production and/or service delivery process"
// APQC PCF 8.0, element 10098, definition: "Creating the new manufacturing/delivery processes for the new products/services, and testing them to ensure proper functioning. Create the production/delivery process for the prototypes that have been built for the new products/services. Conduct trial-runs to test these processes and their integration with the organization's other processes."
export const e2_3_1_10: Element = {
  id: "2.3.1.10", level: 4, parent: E2_3_1,
  pcf_id: 10098,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveryProcessTrialRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure proper functioning", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10089, name: "Eliminate quality and reliability problems"
// APQC PCF 8.0, element 10089, definition: "Eliminating any problems relating to utility of the product/service over the course of its expected lifetime. Tweak the prototype in order to comply with the required quality and reliability standards. Further refine the prototype, so it may be subjected to testing."
export const e2_3_1_11: Element = {
  id: "2.3.1.11", level: 4, parent: E2_3_1,
  pcf_id: 10089,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("eliminate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Bug, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: BugTriageDue }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10090, name: "Conduct in-house product/service testing and evaluate feasibility"
// APQC PCF 8.0, element 10090, definition: "Carrying out an in-house appraisal of the prototypes in order to validate design and feasibility. Test the product/service prototypes to confirm their compliance with design and usability standards. Corroborate the viability of the design, and validate the feasibility of their production. Identify any areas for improvement."
export const e2_3_1_12: Element = {
  id: "2.3.1.12", level: 4, parent: E2_3_1,
  pcf_id: 10090,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Bug, type: "stored", place: "inside" },
    { record: WorkItem, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to confirm their compliance with design and usability standards", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10091, name: "Identify design/development performance indicators"
// APQC PCF 8.0, element 10091, definition: "Identifying performance parameters. Determine the parameters to measure performance of the design and development of the product/service concepts into prototypes."
export const e2_3_1_13: Element = {
  id: "2.3.1.13", level: 4, parent: E2_3_1,
  pcf_id: 10091,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to measure performance of the design and development of the product / service concepts into prototypes", DEFINITION_CUE, 0.96),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10092, name: "Collaborate on design with suppliers and external partners"
// APQC PCF 8.0, element 10092, definition: "Interacting with suppliers and manufactures to determine design decisions. Collaborate with vendors, suppliers, contractors, and subcontractors to verify feasibility of co-producing the prototype's design. Ensure that efforts can be coordinated with other stakeholders in the organization's supply chain ecosystem at the time of manufacturing, producing, or packaging the finished product/service."
export const e2_3_1_14: Element = {
  id: "2.3.1.14", level: 4, parent: E2_3_1,
  pcf_id: 10092,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupplierCollaborationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify feasibility of co - producing the prototype 's design", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};
