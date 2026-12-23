// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1_1, E2_1_2, E2_1_3, E2_1_4, E2_3, E2_3_1, E2_3_1_1, E2_3_1_1_1, E2_3_1_8, E2_3_1_10, E2_3_1_14, E2_3_2 } from "./handles.ts";
import { E13_2_1 } from "../../capabilities/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E3_2_1, E3_2_3, E3_3_3, E3_3_4, E3_3_8, E3_3_9 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_4_1, E1_4_2 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DesignTemplate, InformationTemplate, IssueTemplate, MetricTemplate, PolicyTemplate, ProcessTemplate, ProjectTemplate, RelationshipTemplate, RequirementTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Evidence } from "../../../records/types/evidence.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingDesignSystem } from "../../../records/types/marketing-design-system.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const WarrantyPerformanceComputation = owed("warranty-performance", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");
const WarrantyPolicy = owed("warranty-policy", "record-type", "the function views name it; its schema is not built");
const WorkItem = owed("work-item", "record-type", "the function views name it; its schema is not built");
const DeliveryProcessTrialRequest = owed("delivery-process-trial", "request", "a request kind with no module yet", "delivery process trial");
const ProjectAndTeamRequest = owed("project-and-team", "request", "a request kind with no module yet", "project and team");
const SupplierCollaborationRequest = owed("supplier-collaboration", "request", "a request kind with no module yet", "supplier collaboration");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BugReported = owed("bug-reported", "trigger", "an event with no module yet", "a bug is reported");
const BugTriageDue = owed("bug-triage-due", "trigger", "a schedule with no module yet", "the weekly bug triage is due");
const CapabilityRequirementsAccepted = owed("capability-requirements-accepted", "trigger", "an event with no module yet", "a capability's requirements are accepted");

// APQC PCF 8.0, element 19993, name: "Design and prototype products and services"
// APQC PCF 8.0, element 19993, definition: "Sketching and standardizing product and service based on the market. Analyze the data market competitiveness and innovation attained for the product and service development."
// Ours, printed from the slots below, name: "Make and test the design of a product from first sketch to working model"
// Ours, printed from the slots below, definition: "Make and test the design of a product from first sketch to working model, so that whoever makes a product from first sketch to working model knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the product capability record and the work item record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the budget record. Why this was chosen is stated by the product capability record. That it works is shown by the work item record and the bug record. It is approved only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product, product capability, requirement, work item, bug, warranty policy, project, team plan, marketing design system, stakeholder profile, validation pricing, budget, supplier and money summary records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability, work item, bug and warranty policy records. It raises a project and team request, a delivery process trial request and a supplier collaboration request."
export const e2_3_1: Element = {
  id: "2.3.1", level: 3, parent: E2_3,
  pcf_id: 19993,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make and test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product from first sketch to working model" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: WorkItem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: WorkItem }, { record: Bug }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_2_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_3_9,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_3_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_3_4,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E2_1_2,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E1_4_1,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E2_1_3,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E8_5_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10083, name: "Assign resources to product/service project"
// APQC PCF 8.0, element 10083, definition: "Allocating resources to the design, development, and evaluation of product/service concepts. Allocate funds, personnel, and time for developing the new and/or revised products/services. Begin to design the potential new product/service concepts that have been prioritized and selected for further development."
// Ours, printed from the slots below, name: "Assign the resources for designing and building a product"
// Ours, printed from the slots below, definition: "Assign the resources for designing and building a product, so that the work of designing and building a product is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the work item record and the requirement record. What is there is stated by the team plan record and the budget record. When it is needed is stated by the project record. Where it comes from is stated by a project and team request that activity 2.3.1.1 raises. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because no record says which work waits when people or money run short. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability, requirement, project, team plan and budget records. It is held to the decision rights record. The products agent performs it. It writes the work item record. It raises a project and team request."
export const e2_3_1_1: Element = {
  id: "2.3.1.1", level: 4, parent: E2_3_1,
  pcf_id: 10083,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: Project, words: "designing and building a product" }, {
    what: proposed([{ record: WorkItem }, { record: Requirement }], TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: Budget }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed({ request: ProjectAndTeamRequest, raised_by: E2_3_1_1 }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says which work waits when people or money run short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19994, name: "Identify requirements for product/service design/development partners"
// APQC PCF 8.0, element 19994, definition: "Determining essential elements for collaborators involved in blueprint/development of product/service."
// Ours, printed from the slots below, name: "Define each requirement of the work an outside partner does on a product's design"
// Ours, printed from the slots below, definition: "Define each requirement of the work an outside partner does on a product's design, so that whoever makes the work an outside partner does on a product's design, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record and a project and team request that task 2.3.1.1.1 raises. Where it comes from is stated by the product capability record and the team plan record. What must meet it is stated by the partner record and the supplier record. By when it must hold is stated by the project record. That it holds is shown by nothing, because no record says how a partner's design work is checked. It is changed or dropped only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability, requirement and team plan records. It is held to the decision rights record. The products agent performs it. It raises a project and team request."
export const e2_3_1_1_1: Element = {
  id: "2.3.1.1.1", level: 5, parent: E2_3_1_1,
  pcf_id: 19994,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Partner, words: "the work an outside partner does on a product's design" }, {
    must_hold: proposed([{ record: Requirement }, { request: ProjectAndTeamRequest, raised_by: E2_3_1_1_1 }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ProductCapability }, { record: TeamPlan }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Partner }, { record: Supplier }], TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    check: proposed({ none: "no record says how a partner's design work is checked" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectAndTeamRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10084, name: "Prepare high-level business case and technical assessment"
// APQC PCF 8.0, element 10084, definition: "Preparing a business-level business case and a technical feasibility assessment in order to move the product/service projects forward. Weigh the costs and benefits of designing, developing, and evaluating the shortlisted product/service concepts. Prepare a business case to justify the product/service projects. Conduct a technical appraisal to ensure that the organization has the technical know-how and resources to further develop these concepts."
// Ours, printed from the slots below, name: "Prepare the assessment of the business case for building a product"
// Ours, printed from the slots below, definition: "Prepare the assessment of the business case for building a product, so that whether the business case for building a product is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against the budget record and the goal record. The evidence is stated by the validation pricing record and money summary, which activity 9.7.2.1 computes. What was found is stated by the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by a project and team request that activity 2.3.1.1 raises. Its other object is the assessment of the business's ability to build a product, so that whether the business's ability to build a product is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record and the team plan record. It is held against the requirement record. The evidence is stated by the technology assessment record. What was found is stated by the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by a project and team request that activity 2.3.1.1 raises. It starts when a capability's requirements are accepted or a bug is reported. It reads the product, product capability, requirement, validation pricing, budget and money summary records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_2: Element = {
  id: "2.3.1.2", level: 4, parent: E2_3_1,
  pcf_id: 10084,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "the business case for building a product" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed([{ record: Budget }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationPricing }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ request: ProjectAndTeamRequest, raised_by: E2_3_1_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AssessmentTemplate, { of: ProductCapability, words: "the business's ability to build a product" }, {
      of: proposed([{ record: ProductCapability }, { record: TeamPlan }], TEMPLATE_DRAFT),
      against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
      evidence: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
      found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
      by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      next: proposed({ request: ProjectAndTeamRequest, raised_by: E2_3_1_1 }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("move the product / service projects forward", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10085, name: "Develop product/service design specifications"
// APQC PCF 8.0, element 10085, definition: "Creating design specifications. Create specifications for the design of new or revised product/service concepts as a measure to meet during development. Have the senior functional-level solutioning or design staff create a framework of compliance standards for these products/services."
// Ours, printed from the slots below, name: "Write the design of a product in full detail"
// Ours, printed from the slots below, definition: "Write the design of a product in full detail, so that whoever makes a product in full detail knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the product capability record. How it behaves in use is stated by the product capability record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by the product capability record. That it works is shown by the work item record. It is approved only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product, product capability and requirement records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_3: Element = {
  id: "2.3.1.3", level: 4, parent: E2_3_1,
  pcf_id: 10085,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product in full detail" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    behaves: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16813, name: "Develop user experience design specifications"
// APQC PCF 8.0, element 16813, definition: "Determining the usability and user experience of products and the business impact it creates."
// Ours, printed from the slots below, name: "Write the design of what a customer sees and does in a product"
// Ours, printed from the slots below, definition: "Write the design of what a customer sees and does in a product, so that whoever makes what a customer sees and does in a product knows what to make, and it does what it is for once made. What it must do is stated by the requirement record and the stakeholder profile record. Its parts, and how they fit, are stated by the product capability record and the marketing design system record. How it behaves in use is stated by the product capability record. What it must stay within is stated by the marketing design system record. Why this was chosen is stated by the marketing design system record. That it works is shown by the validation feedback record. It is approved only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability, requirement, marketing design system and stakeholder profile records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_4: Element = {
  id: "2.3.1.4", level: 4, parent: E2_3_1,
  pcf_id: 16813,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "what a customer sees and does in a product" }, {
    does: proposed([{ record: Requirement }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: MarketingDesignSystem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    limits: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    why: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16817, name: "Provide warranty-related recommendations"
// APQC PCF 8.0, element 16817, definition: "Providing warranty plan and pricing specifications for recommendation."
// Ours, printed from the slots below, name: "Recommend the policy on the length and price of a new product's warranty"
// Ours, printed from the slots below, definition: "Recommend the policy on the length and price of a new product's warranty, so that every case of the length and price of a new product's warranty is decided the same way, without asking each time. The rules are stated by the warranty policy record. Whom and what they bind is stated by the product record and the product capability record. The figures it fixes are stated by the warranty policy record and the validation pricing record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no date is set to read a recommendation again. It starts when the product capability record is written. It reads the warranty policy, product, product capability, bug and validation pricing records. It is held to the requirement and decision rights records. The products agent performs it. It writes the warranty policy record."
export const e2_3_1_5: Element = {
  id: "2.3.1.5", level: 4, parent: E2_3_1,
  pcf_id: 16817,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("recommend", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: WarrantyPolicy, words: "the length and price of a new product's warranty" }, {
    rules: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    binds: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    limits: proposed([{ record: WarrantyPolicy }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no date is set to read a recommendation again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10086, name: "Document design specifications"
// APQC PCF 8.0, element 10086, definition: "Documenting requirements to meet in the design of new or revised products/services. Specify technical, quality, and costing requirements, as well as ergonomic, safety, and servicing requirements for such products/services. Ensure the information presented can be understood by the personnel executing the design and includes examples, anecdotal references, and illustrations."
// Ours, printed from the slots below, name: "Keep the information about each version of a product's design"
// Ours, printed from the slots below, definition: "Keep the information about each version of a product's design, so that anyone who may see it can rely on what is on record about each version of a product's design. What it says is stated by the product capability record. Where it comes from is stated by the requirement record. What it is used for is stated by the work item record. That it is right is shown by the requirement record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by nothing, because an old version is kept and no record sets an end. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the product capability record."
export const e2_3_1_6: Element = {
  id: "2.3.1.6", level: 4, parent: E2_3_1,
  pcf_id: 10086,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ProductCapability, words: "each version of a product's design" }, {
    holds: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    source: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    used_for: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    correct: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "an old version is kept and no record sets an end" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10087, name: "Conduct mandatory and elective external reviews"
// APQC PCF 8.0, element 10087, definition: "Conducting any mandatory and elective appraisals of the product/service design specifications in order to ensure compliance with external standards. Carry out external reviews of specifications created for the development of new product/service designs. Conduct mandatory appraisals such as legal and regulatory, as well as any optional assessments that, for instance, pitch the specifications against industrial benchmarks."
// Ours, printed from the slots below, name: "Arrange the assessment of a design that outsiders must or may check"
// Ours, printed from the slots below, definition: "Arrange the assessment of a design that outsiders must or may check, so that whether a design that outsiders must or may check is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against the requirement record and the obligation record. The evidence is stated by the evidence record. What was found is stated by the product capability record. Who judges is stated by nothing, because no record names the outsider who judges a design. What is done about it is stated by the work item record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the product capability record."
export const e2_3_1_7: Element = {
  id: "2.3.1.7", level: 4, parent: E2_3_1,
  pcf_id: 10087,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "a design that outsiders must or may check" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed([{ record: Requirement }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Evidence }, TEMPLATE_DRAFT),
    found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names the outsider who judges a design" }, TEMPLATE_DRAFT),
    next: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure compliance with external standards", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19995, name: "Design products/services"
// APQC PCF 8.0, element 19995, definition: "Creating a sketch of the customer focused product/service in Develop and Manage Products and Services [10003]."
// Ours, printed from the slots below, name: "Make the design of each part of a product"
// Ours, printed from the slots below, definition: "Make the design of each part of a product, so that whoever makes each part of a product knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the product capability record and the work item record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by nothing, because no record says why one design was chosen over another. That it works is shown by the work item record. It is approved only by the decision rights record. It starts when the product capability record is written. It reads the product, product capability, requirement and bug records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_8: Element = {
  id: "2.3.1.8", level: 4, parent: E2_3_1,
  pcf_id: 19995,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "each part of a product" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: WorkItem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one design was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16819, name: "Design for manufacturing"
// APQC PCF 8.0, element 16819, definition: "Carrying out the steps necessary to appropriately manufacture correct parts. This includes designing application, product hardware, mold, casting, mechanical, and electrical aspects of the product."
// Ours, printed from the slots below, name: "Make the design of a product that can be made correctly in quantity"
// Ours, printed from the slots below, definition: "Make the design of a product that can be made correctly in quantity, so that whoever makes a product that can be made correctly in quantity knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the product capability record and the work item record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by nothing, because no record says why one design was chosen over another. That it works is shown by the work item record. It is approved only by the decision rights record. It starts when the product capability record is written. It reads the product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_8_1: Element = {
  id: "2.3.1.8.1", level: 5, parent: E2_3_1_8,
  pcf_id: 16819,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product that can be made correctly in quantity" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: WorkItem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one design was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to appropriately manufacture correct parts", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16820, name: "Design for product servicing"
// APQC PCF 8.0, element 16820, definition: "Creating product application service view to allow for product servicing and refurbishing."
// Ours, printed from the slots below, name: "Make the design of a product that can be serviced and repaired"
// Ours, printed from the slots below, definition: "Make the design of a product that can be serviced and repaired, so that whoever makes a product that can be serviced and repaired knows what to make, and it does what it is for once made. What it must do is stated by the requirement record and the support policy record. Its parts, and how they fit, are stated by the work item record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by nothing, because no record says why one design was chosen over another. That it works is shown by the work item record. It is approved only by the decision rights record. It starts when the product capability record is written. It reads the product, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_8_2: Element = {
  id: "2.3.1.8.2", level: 5, parent: E2_3_1_8,
  pcf_id: 16820,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product that can be serviced and repaired" }, {
    does: proposed([{ record: Requirement }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    made_of: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one design was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16821, name: "Design for re-manufacturing"
// APQC PCF 8.0, element 16821, definition: "Replacing core components and republishing."
// Ours, printed from the slots below, name: "Make the design of a product that can be rebuilt and sold again"
// Ours, printed from the slots below, definition: "Make the design of a product that can be rebuilt and sold again, so that whoever makes a product that can be rebuilt and sold again knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the product record and the work item record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by nothing, because no record says why one design was chosen over another. That it works is shown by the work item record. It is approved only by the decision rights record. It starts when the product capability record is written. It reads the product, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_8_3: Element = {
  id: "2.3.1.8.3", level: 5, parent: E2_3_1_8,
  pcf_id: 16821,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product that can be rebuilt and sold again" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: Product }, { record: WorkItem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one design was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16822, name: "Review product troubleshooting methodology"
// APQC PCF 8.0, element 16822, definition: "Reviewing the design and approach for troubleshooting the product."
// Ours, printed from the slots below, name: "Carry out the assessment of the way faults in a product are found"
// Ours, printed from the slots below, definition: "Carry out the assessment of the way faults in a product are found, so that whether the way faults in a product are found is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against nothing, because no record says how quickly or how surely a fault must be found. The evidence is stated by the bug record. What was found is stated by the work item record. Who judges is stated by the decision rights record. What is done about it is stated by the work item record. It starts when the product capability record is written. It reads the product capability and bug records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_8_4: Element = {
  id: "2.3.1.8.4", level: 5, parent: E2_3_1_8,
  pcf_id: 16822,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Bug, words: "the way faults in a product are found" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how quickly or how surely a fault must be found" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Bug }, TEMPLATE_DRAFT),
    found: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16818, name: "Design and manage product data, design, and bill of materials"
// APQC PCF 8.0, element 16818, definition: "Designing the BOM-Bill of material, manufacturing BOM and Service BOMA bill of materials list for all the raw materials and components/parts used in the producing end product."
// Ours, printed from the slots below, name: "Make the design of a product's parts list and the data that goes with it"
// Ours, printed from the slots below, definition: "Make the design of a product's parts list and the data that goes with it, so that whoever makes a product's parts list and the data that goes with it knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the bill of materials record and the product record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by nothing, because no record says why one design was chosen over another. That it works is shown by the work item record. It is approved only by the decision rights record. It starts when the product capability record is written. It reads the product, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_8_5: Element = {
  id: "2.3.1.8.5", level: 5, parent: E2_3_1_8,
  pcf_id: 16818,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: BillOfMaterials, words: "a product's parts list and the data that goes with it" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: BillOfMaterials }, { record: Product }], TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one design was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16823, name: "Design for product upgrades"
// APQC PCF 8.0, element 16823, definition: "Designing hardware and software upgrade techniques."
// Ours, printed from the slots below, name: "Make the design of a product that can be upgraded after it is sold"
// Ours, printed from the slots below, definition: "Make the design of a product that can be upgraded after it is sold, so that whoever makes a product that can be upgraded after it is sold knows what to make, and it does what it is for once made. What it must do is stated by the requirement record and the version scope record. Its parts, and how they fit, are stated by the work item record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by nothing, because no record says why one design was chosen over another. That it works is shown by the work item record. It is approved only by the decision rights record. It starts when the product capability record is written. It reads the product, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_8_6: Element = {
  id: "2.3.1.8.6", level: 5, parent: E2_3_1_8,
  pcf_id: 16823,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product that can be upgraded after it is sold" }, {
    does: proposed([{ record: Requirement }, { record: VersionScope }], TEMPLATE_DRAFT),
    made_of: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one design was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10088, name: "Build prototypes/proof of concepts"
// APQC PCF 8.0, element 10088, definition: "Building prototypes for shortlisted product/service concepts. Develop prototypes for those product/service concepts that have been identified for further development. Provide proof-of-concepts, and test any processes involved. Build prototypes in line with the design specifications already outlined. Enlist the solutioning and/or design staff."
// Ours, printed from the slots below, name: "Run the project for building a first working model of a product"
// Ours, printed from the slots below, definition: "Run the project for building a first working model of a product, so that building a first working model of a product is finished once, on time, for what was agreed. What it makes is stated by the work item record. What is in it and out of it is stated by the product capability record and the requirement record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the work item record and the budget record. Who works on it is stated by the work item record. What could stop it is stated by the product capability record. The result is accepted only by the decision rights record. It starts when the product capability record is written. It reads the work item, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_9: Element = {
  id: "2.3.1.9", level: 4, parent: E2_3_1,
  pcf_id: 10088,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkItem, words: "building a first working model of a product" }, {
    result: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    scope: proposed([{ record: ProductCapability }, { record: Requirement }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: WorkItem }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    risks: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkItem, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10098, name: "Develop and test prototype production and/or service delivery process"
// APQC PCF 8.0, element 10098, definition: "Creating the new manufacturing/delivery processes for the new products/services, and testing them to ensure proper functioning. Create the production/delivery process for the prototypes that have been built for the new products/services. Conduct trial-runs to test these processes and their integration with the organization's other processes."
// Ours, printed from the slots below, name: "Develop and test the process for making and delivering a product on trial"
// Ours, printed from the slots below, definition: "Develop and test the process for making and delivering a product on trial, so that making and delivering a product on trial comes out the same way each time, whoever does the work. What starts it is stated by the work item record. What it takes in is stated by the work item record and the product capability record. The steps are stated by the process record. The rules it is held to are stated by the requirement record. What comes out is stated by a delivery process trial request that activity 2.3.1.10 raises. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when the product capability record is written or the work item record is written. It reads the product capability and work item records. It is held to the requirement and decision rights records. The products agent performs it. It raises a delivery process trial request."
export const e2_3_1_10: Element = {
  id: "2.3.1.10", level: 4, parent: E2_3_1,
  pcf_id: 10098,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop and test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "making and delivering a product on trial" }, {
    start: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    uses: proposed([{ record: WorkItem }, { record: ProductCapability }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    result: proposed({ request: DeliveryProcessTrialRequest, raised_by: E2_3_1_10 }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryProcessTrialRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure proper functioning", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10089, name: "Eliminate quality and reliability problems"
// APQC PCF 8.0, element 10089, definition: "Eliminating any problems relating to utility of the product/service over the course of its expected lifetime. Tweak the prototype in order to comply with the required quality and reliability standards. Further refine the prototype, so it may be subjected to testing."
// Ours, printed from the slots below, name: "Remove each issue with a product's quality and how long it lasts"
// Ours, printed from the slots below, definition: "Remove each issue with a product's quality and how long it lasts, so that what has gone wrong with a product's quality and how long it lasts is put right, and does not come back. What went wrong is stated by the bug record. Whom it harms, and how badly, is stated by the bug record and the product capability record. Why it happened is stated by nothing, because a bug record says how to repeat a fault and not why it happens. What puts it right is stated by the bug record and the work item record. Who answers for it is stated by the product capability record. That it is over is shown by the bug record. It starts when the weekly bug triage is due. It reads the bug, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the bug record."
export const e2_3_1_11: Element = {
  id: "2.3.1.11", level: 4, parent: E2_3_1,
  pcf_id: 10089,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("remove", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Bug, words: "a product's quality and how long it lasts" }, {
    what: proposed({ record: Bug }, TEMPLATE_DRAFT),
    harmed: proposed([{ record: Bug }, { record: ProductCapability }], TEMPLATE_DRAFT),
    cause: proposed({ none: "a bug record says how to repeat a fault and not why it happens" }, TEMPLATE_DRAFT),
    fix: proposed([{ record: Bug }, { record: WorkItem }], TEMPLATE_DRAFT),
    owner: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10090, name: "Conduct in-house product/service testing and evaluate feasibility"
// APQC PCF 8.0, element 10090, definition: "Carrying out an in-house appraisal of the prototypes in order to validate design and feasibility. Test the product/service prototypes to confirm their compliance with design and usability standards. Corroborate the viability of the design, and validate the feasibility of their production. Identify any areas for improvement."
// Ours, printed from the slots below, name: "Carry out the assessment of a working model before any customer sees it"
// Ours, printed from the slots below, definition: "Carry out the assessment of a working model before any customer sees it, so that whether a working model before any customer sees it is good enough is known from evidence, and something is done about it. What is looked at is stated by the work item record and the product capability record. It is held against the requirement record. The evidence is stated by the work item record. What was found is stated by the bug record and the work item record. Who judges is stated by the decision rights record. What is done about it is stated by the bug record and the work item record. It starts when the product capability record is written. It reads the product capability, requirement and work item records. It is held to the requirement record. The products agent performs it. It writes the bug and work item records."
export const e2_3_1_12: Element = {
  id: "2.3.1.12", level: 4, parent: E2_3_1,
  pcf_id: 10090,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: WorkItem, words: "a working model before any customer sees it" }, {
    of: proposed([{ record: WorkItem }, { record: ProductCapability }], TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    found: proposed([{ record: Bug }, { record: WorkItem }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed([{ record: Bug }, { record: WorkItem }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to confirm their compliance with design and usability standards", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10091, name: "Identify design/development performance indicators"
// APQC PCF 8.0, element 10091, definition: "Identifying performance parameters. Determine the parameters to measure performance of the design and development of the product/service concepts into prototypes."
// Ours, printed from the slots below, name: "Choose each metric of the work of designing and building a product"
// Ours, printed from the slots below, definition: "Choose each metric of the work of designing and building a product, so that how the work of designing and building a product is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the product capability record and the goal record. Who answers for it is stated by the metric record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability and requirement records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_13: Element = {
  id: "2.3.1.13", level: 4, parent: E2_3_1,
  pcf_id: 10091,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ProductCapability, words: "the work of designing and building a product" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed([{ record: ProductCapability }, { record: Goal }], TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to measure performance of the design and development of the product / service concepts into prototypes", DEFINITION_CUE, 0.96),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10092, name: "Collaborate on design with suppliers and external partners"
// APQC PCF 8.0, element 10092, definition: "Interacting with suppliers and manufactures to determine design decisions. Collaborate with vendors, suppliers, contractors, and subcontractors to verify feasibility of co-producing the prototype's design. Ensure that efforts can be coordinated with other stakeholders in the organization's supply chain ecosystem at the time of manufacturing, producing, or packaging the finished product/service."
// Ours, printed from the slots below, name: "Build the relationship with a supplier who helps design a product"
// Ours, printed from the slots below, definition: "Build the relationship with a supplier who helps design a product, so that a supplier who helps design a product and the business both keep getting what they stay for. The other side is stated by the supplier record. What the business gets from it is stated by the supplier record and a supplier collaboration request that activity 2.3.1.14 raises. What the business owes them is stated by the supplier contract record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes. It starts when the product capability record is written. It reads the product capability, requirement and supplier records. It is held to the requirement and decision rights records. The products agent performs it. It raises a supplier collaboration request."
export const e2_3_1_14: Element = {
  id: "2.3.1.14", level: 4, parent: E2_3_1,
  pcf_id: 10092,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "a supplier who helps design a product" }, {
    party: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    gives: proposed([{ record: Supplier }, { request: SupplierCollaborationRequest, raised_by: E2_3_1_14 }], TEMPLATE_DRAFT),
    owed: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplierCollaborationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify feasibility of co - producing the prototype 's design", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
