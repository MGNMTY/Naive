// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_1_2, E8_1_2_2, E8_1_6, E8_1_6_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, DecisionTemplate, GoalTemplate, InformationTemplate, RelationshipTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItCustomerCapabilityComputation = owed("it-customer-capability", "computation", "a computation with no module yet");
const ItLandscapeComputation = owed("it-landscape", "computation", "a computation with no module yet");
const RelationshipMechanismDecision = owed("relationship-mechanism", "decision", "a decision kind with no module yet", "relationship mechanism");
const ItServiceCatalogDocument = owed("it-service-catalog", "document-kind", "a document kind with no module yet", "IT service catalog");
const ItLandscape = owed("it-landscape", "record-type", "a derived record type with no module yet");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const RequirementRequest = owed("requirement", "request", "a request kind with no module yet", "requirement");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const FunctionGoalChanged = owed("function-goal-changed", "trigger", "an event with no module yet", "a function's goals change");
const ItRelationshipReviewDue = owed("it-relationship-review-due", "trigger", "a schedule with no module yet", "the review of the relationship between IT and its customers falls due");

// APQC PCF 8.0, element 20641, name: "Manage IT customer relationships"
// APQC PCF 8.0, element 20641, definition: "Managing the IT relationship with its customers by systematically coordinating interactions over multiple touch points on a regular basis. Coordinate the IT's efforts to reach out to its customers, which include emails, social-media interactions, newsletters, and direct conversations."
// Ours, printed from the slots below, name: "Keep up the relationship with each group that uses IT"
// Ours, printed from the slots below, definition: "Keep up the relationship with each group that uses IT, so that each group that uses IT and the business both keep getting what they stay for. The other side is stated by the service record. What the business gets from it is stated by the goal record. What the business owes them is stated by the it service level record. Who speaks to them, and how often, is stated by the relationship mechanism decision. What has passed between them is stated by the service request record. How it stands now is seen from it customer capability, which activity 8.1.1.2 computes. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the goal, it landscape, service and IT service catalog records. It is held to the decision rights record. The IT agent performs it. It records the relationship mechanism decision. It raises a requirement request."
export const e8_1_6: Element = {
  id: "8.1.6", level: 3, parent: E8_1,
  pcf_id: 20641,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: RelationshipMechanismDecision, words: "each group that uses IT" }, {
    party: proposed({ record: Service }, TEMPLATE_DRAFT),
    gives: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owed: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    contact: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    history: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    health: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RelationshipMechanismDecision, type: "stored", place: "inside" },
    { record: RequirementRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServiceCatalogDocument, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FunctionGoalChanged },
    { kind: "schedule", ref: ItRelationshipReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20642, name: "Establish relationship management mechanisms"
// APQC PCF 8.0, element 20642, definition: "Create mechanisms for effective public relationship in order to preserve the image and goodwill of the organization through the process."
// Ours, printed from the slots below, name: "Make the decision about how each group raises its needs with IT"
// Ours, printed from the slots below, definition: "Make the decision about how each group raises its needs with IT, so that the choice about how each group raises its needs with IT is made once, by the one who may make it, for reasons that can be read later. The question is stated by the relationship mechanism decision. What could be chosen is stated by the relationship mechanism decision. The options are judged by the goal record. What is known about each option is stated by the service record and it landscape, which activity 8.1.2.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship mechanism decision. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the service and goal records. It is held to the decision rights record. The founder performs it. It records the relationship mechanism decision."
export const e8_1_6_1: Element = {
  id: "8.1.6.1", level: 4, parent: E8_1_6,
  pcf_id: 20642,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RelationshipMechanismDecision, words: "how each group raises its needs with IT" }, {
    question: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Service }, { computed: ItLandscapeComputation, from: E8_1_2_2 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RelationshipMechanismDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_1_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("preserve the image", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20643, name: "Understand IT customer strategy"
// APQC PCF 8.0, element 20643, definition: "Understanding the strategy for staff dependent on information technology. Create a plan to create services and solutions, conduct daily operations, and train new employees."
// Ours, printed from the slots below, name: "Understand each goal for a group that uses IT"
// Ours, printed from the slots below, definition: "Understand each goal for a group that uses IT, so that everyone working on a group that uses IT can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the goal record. It is held to the decision rights record. The IT agent performs it. It raises a requirement request."
export const e8_1_6_2: Element = {
  id: "8.1.6.2", level: 4, parent: E8_1_6,
  pcf_id: 20643,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "a group that uses IT" }, {
    true_when: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RequirementRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Goal, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20644, name: "Understand IT customer environment"
// APQC PCF 8.0, element 20644, definition: "Understanding the environment of staff dependent on information technology. Assess and evaluate services and solutions used by customers to conduct daily operations, and train new employees."
// Ours, printed from the slots below, name: "Gather the information about the systems and services each group works with"
// Ours, printed from the slots below, definition: "Gather the information about the systems and services each group works with, so that anyone who may see it can rely on what is on record about the systems and services each group works with. What it says is stated by it landscape, which activity 8.1.2.2 computes and the service record. Where it comes from is stated by the connection record, the configuration item record and the service record. What it is used for is stated by the relationship mechanism decision. That it is right is shown by nothing, because no record says who checked the list against what each group really uses. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because the list is worked out again on each read and is not kept. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the it landscape and service records. It is held to the decision rights record. The IT agent performs it. It records the relationship mechanism decision."
export const e8_1_6_3: Element = {
  id: "8.1.6.3", level: 4, parent: E8_1_6,
  pcf_id: 20644,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Service, words: "the systems and services each group works with" }, {
    holds: proposed([{ computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: Service }], TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: ConfigurationItem }, { record: Service }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says who checked the list against what each group really uses" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the list is worked out again on each read and is not kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RelationshipMechanismDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItLandscape, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20645, name: "Communicate IT capabilities"
// APQC PCF 8.0, element 20645, definition: "Conveying the goals and objectives of the IT function and how it contributes to the overall business objectives to staff and departments across the organization."
// Ours, printed from the slots below, name: "Send the communication about the help IT can give each group"
// Ours, printed from the slots below, definition: "Send the communication about the help IT can give each group, so that the people the help IT can give each group matters to know what they need to know, in time to use it. Whom it is for is stated by the service record. What it says is stated by the IT service catalog record. In whose name it is sent is stated by nothing, because no record says in whose name IT writes to the business's own people. Where and when it reaches them is stated by the relationship mechanism decision. What it changed is seen from it customer capability, which activity 8.1.1.2 computes. It goes out only once approved by the publication policy record. It starts when the relationship mechanism decision is taken. It reads the IT service catalog and relationship mechanism records. It is held to the decision rights record. The IT agent performs it."
export const e8_1_6_4: Element = {
  id: "8.1.6.4", level: 4, parent: E8_1_6,
  pcf_id: 20645,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ItServiceCatalogDocument, words: "the help IT can give each group" }, {
    audience: proposed({ record: Service }, TEMPLATE_DRAFT),
    message: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name IT writes to the business's own people" }, TEMPLATE_DRAFT),
    channel: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("it offers the IT service catalog that Plan and communicate IT services compiled, and makes neither the relationship decision nor a requirement request"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: proposed([
    { record: ItServiceCatalogDocument, place: "inside" },
    { record: RelationshipMechanismDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20646, name: "Manage IT requirements"
// APQC PCF 8.0, element 20646, definition: "Managing the IT requirements for business objectives. Identify the requirements of hardware and software equipment to store, retrieve, transmit, and manipulate data related to business operations. Consider factors such as functional, design, growth phases, and delivery schedule while managing IT requirements."
// Ours, printed from the slots below, name: "Update each requirement of the systems each group works with"
// Ours, printed from the slots below, definition: "Update each requirement of the systems each group works with, so that whoever makes the systems each group works with, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record. What must meet it is stated by the requirement record and a requirement request that activity 8.1.6.5 raises. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the goal and it landscape records. It is held to the decision rights record. The IT agent performs it. It raises a requirement request."
export const e8_1_6_5: Element = {
  id: "8.1.6.5", level: 4, parent: E8_1_6,
  pcf_id: 20646,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "the systems each group works with" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Goal }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: Requirement }, { request: RequirementRequest, raised_by: E8_1_6_5 }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RequirementRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ItLandscape, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
