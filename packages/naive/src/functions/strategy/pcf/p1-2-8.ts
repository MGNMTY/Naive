// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2, E1_2_8, E1_2_8_1, E1_2_8_2, E1_2_8_3 } from "./handles.ts";
import { E6_2_1, E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E8_1_6 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CapabilityTemplate, ChangeTemplate, ClassificationTemplate, CustomerExperience, DesignTemplate, InformationTemplate, IssueTemplate, PlanTemplate, StrategyTemplate, VisionTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { CustomerJourney } from "../../../records/types/customer-journey.record.ts";
import { Customer } from "../../../records/types/customer.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerInsightComputation = owed("customer-insight", "computation", "a computation with no module yet");
const ProductSatisfactionComputation = owed("product-satisfaction", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const MarketingContent = owed("marketing-content", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BugsCrossedLine = owed("bugs-crossed-line", "trigger", "an event with no module yet", "bugs cross a line");
const CustomerProfileAccepted = owed("customer-profile-accepted", "trigger", "an event with no module yet", "the customer profile is accepted");

// APQC PCF 8.0, element 19959, name: "Develop customer experience strategy"
// APQC PCF 8.0, element 19959, definition: "Defining a roadmap to meet customer expectations while considering how it will affect the business."
// Ours, printed from the slots below, name: "Develop the strategy for how customers experience the business"
// Ours, printed from the slots below, definition: "Develop the strategy for how customers experience the business, so that the separate choices about how customers experience the business pull the same way. The goal it serves is stated by the customer experience strategy record and the goal record. What stands in the way is stated by the bug record and the validation feedback record. The approach chosen is stated by the customer experience strategy record. What it chooses not to do is stated by nothing, because no record says which kinds of experience the business chooses not to give. Why it should work is stated by the validation interview record and the validation problem record. Whether it works is seen from product satisfaction, which activity 6.5.3.4 computes. It is settled, and changed, only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation problem, validation interview, validation feedback, product, product capability, bug and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8: Element = {
  id: "1.2.8", level: 3, parent: E1_2,
  pcf_id: 19959,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CustomerExperienceStrategy, words: "how customers experience the business" }, {
    end: proposed([{ record: CustomerExperienceStrategy }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Bug }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    approach: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says which kinds of experience the business chooses not to give" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValidationInterview }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductSatisfactionComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomerProfileAccepted },
    { kind: "event", ref: BugsCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet customer expectations while considering how it will affect the business", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E6_2_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19960, name: "Assess customer experience"
// APQC PCF 8.0, element 19960, definition: "Measuring customer feedback in regard to product and services effectiveness based on overall satisfaction. The data to be analyzed is collected through surveys, customer responses, and feedback based on the delivered products/services."
// Ours, printed from the slots below, name: "Carry out the assessment of how customers experience the business today"
// Ours, printed from the slots below, definition: "Carry out the assessment of how customers experience the business today, so that whether how customers experience the business today is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the marketing brand record. It is held against the stakeholder profile record. The evidence is stated by the validation interview record, the validation feedback record and the bug record. What was found is stated by the customer experience strategy record. Who judges is stated by the role record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation interview, validation feedback, product, bug and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1: Element = {
  id: "1.2.8.1", level: 4, parent: E1_2_8,
  pcf_id: 19960,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerExperienceStrategy, words: "how customers experience the business today" }, {
    of: proposed([{ record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    against: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }, { record: Bug }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19961, name: "Identify and review customer touchpoints"
// APQC PCF 8.0, element 19961, definition: "Creating methods to gauge customer experiences, expectations, and suggestions. Review both liked and disliked areas of product/services to be delivered. Evaluate touchpoints based on the nature of product/service in the market e.g., billboards, web sites, direct mail, service calls, etc."
// Ours, printed from the slots below, name: "Gather the information about the places where customers meet the business"
// Ours, printed from the slots below, definition: "Gather the information about the places where customers meet the business, so that anyone who may see it can rely on what is on record about the places where customers meet the business. What it says is stated by the customer experience strategy record. Where it comes from is stated by the validation interview record, the stakeholder profile record, the product record and the marketing brand record. What it is used for is stated by the customer experience strategy record. That it is right is shown by the validation interview record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long the list of places is kept. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation interview, product and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1_1: Element = {
  id: "1.2.8.1.1", level: 5, parent: E1_2_8_1,
  pcf_id: 19961,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerJourney, words: "the places where customers meet the business" }, {
    holds: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    source: proposed([{ record: ValidationInterview }, { record: StakeholderProfile }, { record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    correct: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the list of places is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to gauge customer experiences , expectations , and suggestions", DEFINITION_CUE, 0.88),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19962, name: "Assess customer experience across touchpoints"
// APQC PCF 8.0, element 19962, definition: "Evaluating customer experiences, expectations, and suggestions in both liked and disliked areas of the product or services. Analyze all modes of communication, human and physical interactions, or customers’ experience during the relationship lifecycle with your organization. Evaluate the gaps/further development/alterations to the existing product/service to attain better customer response."
// Ours, printed from the slots below, name: "Carry out the assessment of each place where customers meet the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of each place where customers meet the business, so that whether each place where customers meet the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer experience strategy record. It is held against the stakeholder profile record and the validation problem record. The evidence is stated by the validation interview record, the validation feedback record and the product record. What was found is stated by the customer experience strategy record. Who judges is stated by the role record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the validation interview, validation feedback and product records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1_2: Element = {
  id: "1.2.8.1.2", level: 5, parent: E1_2_8_1,
  pcf_id: 19962,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerJourney, words: "each place where customers meet the business" }, {
    of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    against: proposed([{ record: StakeholderProfile }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19963, name: "Perform root cause analysis of problematic customer experiences"
// APQC PCF 8.0, element 19963, definition: "Analyzing the core reason for the customer experience/feedback/response about the product/service to take considerable action for better customer experience."
// Ours, printed from the slots below, name: "Find the cause of each issue with how customers experience the business"
// Ours, printed from the slots below, definition: "Find the cause of each issue with how customers experience the business, so that what has gone wrong with how customers experience the business is put right, and does not come back. What went wrong is stated by the validation feedback record and the bug record. Whom it harms, and how badly, is stated by the validation feedback record and the bug record. Why it happened is stated by the customer experience strategy record. What puts it right is stated by the customer experience strategy record. Who answers for it is stated by the role record. That it is over is shown by the bug record. It starts when the customer profile is accepted or bugs cross a line. It reads the validation feedback and bug records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1_3: Element = {
  id: "1.2.8.1.3", level: 5, parent: E1_2_8_1,
  pcf_id: 19963,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.49), content: proposed("find the cause of", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ValidationFeedback, words: "how customers experience the business" }, {
    what: proposed([{ record: ValidationFeedback }, { record: Bug }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: ValidationFeedback }, { record: Bug }], TEMPLATE_DRAFT),
    cause: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    fix: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    owner: proposed({ record: Role }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValidationFeedback, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19964, name: "Design customer experience"
// APQC PCF 8.0, element 19964, definition: "Creating a design of how customers interact with the business by analyzing data captured through various customer interaction and customer involvement. These will be captured through various channels such as customer satisfaction surveys, feedback forms, product reviews, targeted studies, observational studies, or voice of customer research."
// Ours, printed from the slots below, name: "Design the customer experience of all customers"
// Ours, printed from the slots below, definition: "Design the customer experience of all customers, so that all customers find dealing with the business easy, and come back. The one it belongs to is stated by the stakeholder profile record. What they go through is stated by the customer experience strategy record. How it goes for them is seen from the validation interview record and the validation feedback record. Where it fails them is stated by the customer experience strategy record. What the business does behind each stage is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, stakeholder profile, validation problem, validation interview, validation feedback, product and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2: Element = {
  id: "1.2.8.2", level: 4, parent: E1_2_8,
  pcf_id: 19964,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CustomerExperience, { of: CustomerExperienceStrategy, words: "all customers" }, {
    who: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    feels: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    behind: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16612, name: "Define and manage personas"
// APQC PCF 8.0, element 16612, definition: "Identifying a set of characteristics that define the demographic and behavioral patterns of the customer. Further, use persona scoring to design your marketing strategies around personas, and measure and optimize your interactions with the contacts classified by a certain persona."
// Ours, printed from the slots below, name: "Define and update the classification of typical customers"
// Ours, printed from the slots below, definition: "Define and update the classification of typical customers, so that two people put the same typical customers in the same group. The groups are stated by the customer experience strategy record. Which group is part of which is stated by nothing, because the typical customers stand side by side, and none is part of another. What puts a thing in a group is stated by the stakeholder profile record and the validation interview record. Who relies on it is stated by the customer experience strategy record. It is changed only by the role record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile and validation interview records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_1: Element = {
  id: "1.2.8.2.1", level: 5, parent: E1_2_8_2,
  pcf_id: 16612,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("define and update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: StakeholderProfile, words: "typical customers" }, {
    groups: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    order: proposed({ none: "the typical customers stand side by side, and none is part of another" }, TEMPLATE_DRAFT),
    test: proposed([{ record: StakeholderProfile }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    used_by: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Role }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to design your marketing strategies around personas", DEFINITION_CUE, 0.77, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19965, name: "Create customer journey maps"
// APQC PCF 8.0, element 19965, definition: "Creating a story of the customer's experience: from initial contact, through the process of engagement and into a long-term relationship. The goal is to teach organization about the customer."
// Ours, printed from the slots below, name: "Map the customer experience of buyers from first contact to long after the sale"
// Ours, printed from the slots below, definition: "Map the customer experience of buyers from first contact to long after the sale, so that buyers from first contact to long after the sale find dealing with the business easy, and come back. The one it belongs to is stated by the customer experience strategy record and the stakeholder profile record. What they go through is stated by the customer experience strategy record. How it goes for them is seen from the validation interview record. Where it fails them is stated by the customer experience strategy record. What the business does behind each stage is stated by the product record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, stakeholder profile, validation interview and product records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_2: Element = {
  id: "1.2.8.2.2", level: 5, parent: E1_2_8_2,
  pcf_id: 19965,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("map", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerExperience, { of: CustomerJourney, words: "buyers from first contact to long after the sale" }, {
    who: proposed([{ record: CustomerExperienceStrategy }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    feels: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    behind: proposed({ record: Product }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to teach organization about the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19966, name: "Define single view of the customer for the organization"
// APQC PCF 8.0, element 19966, definition: "Defining parameters to show aggregated, consistent, and holistic representation of known data about customers. Define key parameters which enable the tracking of customers and communications across every channel."
// Ours, printed from the slots below, name: "Define the information about each customer across every channel"
// Ours, printed from the slots below, definition: "Define the information about each customer across every channel, so that anyone who may see it can rely on what is on record about each customer across every channel. What it says is stated by the customer experience strategy record. Where it comes from is stated by the stakeholder profile record, the customer record and the interaction record. What it is used for is stated by the customer experience strategy record. That it is right is shown by nothing, because no record says how the facts about one customer are checked against each other. Who may see and change it is stated by the permission record. How long it is kept is stated by the access and retention decision. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile record. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_3: Element = {
  id: "1.2.8.2.3", level: 5, parent: E1_2_8_2,
  pcf_id: 19966,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Customer, words: "each customer across every channel" }, {
    holds: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    source: proposed([{ record: StakeholderProfile }, { record: Customer }, { record: Interaction }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says how the facts about one customer are checked against each other" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: StakeholderProfile, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19967, name: "Define a vision for the customer experience"
// APQC PCF 8.0, element 19967, definition: "Establishing a direction and vision on how the organization behaves towards customers in a consistent, effective way. The key attributes for customer experience vision consists of emotional connection, commitments and expectations, compelling value proposition, and ease of understanding the organization's behavior."
// Ours, printed from the slots below, name: "Write down the vision of the customer experience"
// Ours, printed from the slots below, definition: "Write down the vision of the customer experience, so that anyone who chooses for the customer experience can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the customer experience strategy record. The date it is meant for is stated by nothing, because no record gives a date for the experience the business means to reach. Why this end was chosen is stated by the stakeholder profile record, the validation problem record and the marketing brand record. How it is seen to come closer is the validation feedback record. It is settled, and changed, only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation problem and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_4: Element = {
  id: "1.2.8.2.4", level: 5, parent: E1_2_8_2,
  pcf_id: 19967,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(VisionTemplate, { of: CustomerExperienceStrategy, words: "the customer experience" }, {
    end_state: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    horizon: proposed({ none: "no record gives a date for the experience the business means to reach" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: ValidationProblem }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    progress: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19968, name: "Validate with customers"
// APQC PCF 8.0, element 19968, definition: "Creating a process to validate the sales process and the assumptions that underpin the business model. Understand if the products/services have a repeatable, scalable business model around that product."
// Ours, printed from the slots below, name: "Carry out the assessment of what customers make of the planned experience"
// Ours, printed from the slots below, definition: "Carry out the assessment of what customers make of the planned experience, so that whether what customers make of the planned experience is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer experience strategy record. It is held against the validation interview record. The evidence is stated by the validation interview record and the validation feedback record. What was found is stated by the customer experience strategy record. Who judges is stated by the validation interview record and the validation feedback record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, validation interview and validation feedback records. The founder performs it. It writes the customer experience strategy record."
export const e1_2_8_2_5: Element = {
  id: "1.2.8.2.5", level: 5, parent: E1_2_8_2,
  pcf_id: 19968,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerExperienceStrategy, words: "what customers make of the planned experience" }, {
    of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    against: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to validate the sales process and the assumptions that underpin the business model", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19969, name: "Align experience with brand values and business strategies"
// APQC PCF 8.0, element 19969, definition: "Aligning and defining a relevant, differentiated, and credible value proposition for the brand. Align experience to ensure that the product and service quality is consistent with brand promise and business strategies."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between the planned experience, the brand and the strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between the planned experience, the brand and the strategy, so that whether the fit between the planned experience, the brand and the strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer experience strategy record. It is held against the marketing brand record and the long term strategy record. The evidence is stated by the product record and the marketing brand record. What was found is stated by the customer experience strategy record. Who judges is stated by the role record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, product and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_6: Element = {
  id: "1.2.8.2.6", level: 5, parent: E1_2_8_2,
  pcf_id: 19969,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.6), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerExperienceStrategy, words: "the fit between the planned experience, the brand and the strategy" }, {
    of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    against: proposed([{ record: MarketingBrand }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19970, name: "Develop content strategy"
// APQC PCF 8.0, element 19970, definition: "Planning, development, and management of content-written or in other media. Getting the right content to the right user at the right time through strategic planning of content creation, delivery, and governance."
// Ours, printed from the slots below, name: "Develop the strategy for what the business publishes for its customers"
// Ours, printed from the slots below, definition: "Develop the strategy for what the business publishes for its customers, so that the separate choices about what the business publishes for its customers pull the same way. The goal it serves is stated by the customer experience strategy record. What stands in the way is stated by nothing, because no record says what keeps the right words from reaching customers. The approach chosen is stated by the customer experience strategy record. What it chooses not to do is stated by nothing, because no record says what the business chooses not to publish. Why it should work is stated by the stakeholder profile record and the marketing brand record. Whether it works is seen from customer insight, which process 3.3.6 computes. It is settled, and changed, only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, stakeholder profile and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_7: Element = {
  id: "1.2.8.2.7", level: 5, parent: E1_2_8_2,
  pcf_id: 19970,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: MarketingContent, words: "what the business publishes for its customers" }, {
    end: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what keeps the right words from reaching customers" }, TEMPLATE_DRAFT),
    approach: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says what the business chooses not to publish" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    progress: proposed({ computed: CustomerInsightComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19971, name: "Design customer experience support structure"
// APQC PCF 8.0, element 19971, definition: "Creating a roadmap for customer experience support with an overall approach, process flow, and impact timeframe."
// Ours, printed from the slots below, name: "Draw up the design of the support behind the customer experience"
// Ours, printed from the slots below, definition: "Draw up the design of the support behind the customer experience, so that whoever makes the support behind the customer experience knows what to make, and it does what it is for once made. What it must do is stated by the customer experience strategy record. Its parts, and how they fit, are stated by the customer experience strategy record. How it behaves in use is stated by the customer experience strategy record. What it must stay within is stated by the product capability record. Why this was chosen is stated by nothing, because no record says why this kind of support was chosen over another. That it works is shown by nothing, because nothing shows yet that the support works for customers. It is approved only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy and product capability records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_3: Element = {
  id: "1.2.8.3", level: 4, parent: E1_2_8,
  pcf_id: 19971,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: CustomerExperienceStrategy, words: "the support behind the customer experience" }, {
    does: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    made_of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    behaves: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    limits: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this kind of support was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ none: "nothing shows yet that the support works for customers" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19972, name: "Identify required capabilities"
// APQC PCF 8.0, element 19972, definition: "Determining the necessary skills and competencies required to efficiently collect customer experiences through the support structure."
// Ours, printed from the slots below, name: "Identify the capability for giving customers the planned experience"
// Ours, printed from the slots below, definition: "Identify the capability for giving customers the planned experience, so that the business can do what giving customers the planned experience asks of it when it is needed. What it lets the business do is stated by the product capability record. How well it can do it today is stated by the product capability record. How well it needs to is stated by the customer experience strategy record. It rests on the team plan record. What the shortfall costs is stated by nothing, because no record says what a missing ability costs the business. Who answers for it is stated by the product capability record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy and product capability records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_3_1: Element = {
  id: "1.2.8.3.1", level: 5, parent: E1_2_8_3,
  pcf_id: 19972,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ProductCapability, words: "giving customers the planned experience" }, {
    does: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    level: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    needed: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what a missing ability costs the business" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19973, name: "Identify impact on functional processes"
// APQC PCF 8.0, element 19973, definition: "Identifying the effect of customer experience through customer experience support structure on other functions of customer services related to customer."
// Ours, printed from the slots below, name: "Identify each change to the work other functions do for customers"
// Ours, printed from the slots below, definition: "Identify each change to the work other functions do for customers, so that the work other functions do for customers is altered on purpose, and what depended on the old way still works. What is altered is stated by the customer experience strategy record. Why it is made is stated by the customer experience strategy record. Whom and what it touches is stated by the customer experience strategy record and the process record. What could go wrong is stated by nothing, because no record says what could go wrong in the other functions. How it is undone is stated by nothing, because no record says how such a change is undone. It is approved only by the decision rights record. That it took hold is shown by the process record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy record. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_3_2: Element = {
  id: "1.2.8.3.2", level: 5, parent: E1_2_8_3,
  pcf_id: 19973,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "the work other functions do for customers" }, {
    from_to: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    reason: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    touches: proposed([{ record: CustomerExperienceStrategy }, { record: Process }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong in the other functions" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how such a change is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: CustomerExperienceStrategy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19974, name: "Develop customer experience roadmap to develop and implement defined capabilities"
// APQC PCF 8.0, element 19974, definition: "Defining a standard guideline to create and execute the capacities of registering customer experiences in a timely manner. Create a common understanding of what behaviors are required to implement the strategy. Define what talent/skills your organization needs to reach customer experience goals."
// Ours, printed from the slots below, name: "Make the plan for building what the planned experience needs"
// Ours, printed from the slots below, definition: "Make the plan for building what the planned experience needs, so that those who work on building what the planned experience needs reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer experience strategy record. The work that gets there is stated by the customer experience strategy record and the product capability record. Who does each part is stated by the product capability record. By when each part is done is stated by the customer experience strategy record. The money and hours it may use are stated by nothing, because the roadmap gives no money or hours until its items become strategic projects. What it takes for granted is stated by nothing, because no record says what the roadmap takes for granted. Whether it is on course is seen from the strategic initiative record. It is approved only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy and product capability records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_4: Element = {
  id: "1.2.8.4", level: 4, parent: E1_2_8,
  pcf_id: 19974,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerExperienceStrategy, words: "building what the planned experience needs" }, {
    result: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    work: proposed([{ record: CustomerExperienceStrategy }, { record: ProductCapability }], TEMPLATE_DRAFT),
    who: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    dates: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the roadmap gives no money or hours until its items become strategic projects" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the roadmap takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reach customer experience goals", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
