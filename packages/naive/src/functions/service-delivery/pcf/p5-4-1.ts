// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_3_1, E5_4, E5_4_1, E5_4_1_6 } from "./handles.ts";
import { E13_8_2 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, AssessmentTemplate, GoalTemplate, PlanTemplate, PolicyTemplate, ProjectTemplate, RequirementTemplate, ResourceTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const CoverCapacityGapDecision = owed("cover-capacity-gap", "decision", "a decision kind with no module yet", "cover capacity gap");
const ProceedWithChangeDecision = owed("proceed-with-change", "decision", "a decision kind with no module yet", "proceed with change");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ServiceSystem = owed("service-system", "record-type", "the function views name it; its schema is not built");
const SystemPartRequest = owed("system-part", "request", "a request kind with no module yet", "system part");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerAgreementSigned = owed("customer-agreement-signed", "trigger", "an event with no module yet", "a customer agreement is signed");
const ServiceSalesOrderRecorded = owed("service-sales-order-recorded", "trigger", "an event with no module yet", "a sales order for a service offer is recorded");

// APQC PCF 8.0, element 20059, name: "Initiate service delivery"
// APQC PCF 8.0, element 20059, definition: "Collaborating with the customer to understand service needs. Review, understand, and modify the delivery scope with the organization needs of the customer in mind. Confirm readiness and identify, select, and assign resources. Plan for service delivery."
// Ours, printed from the slots below, name: "Open the project for a service a customer has just agreed to"
// Ours, printed from the slots below, definition: "Open the project for a service a customer has just agreed to, so that a service a customer has just agreed to is finished once, on time, for what was agreed. What it makes is stated by the service engagement record and the sales order record. What is in it and out of it is stated by the customer contract record and the service offer record. When it starts and ends is stated by the service engagement record. The money and hours it may use are stated by the service engagement record and the customer contract record. Who works on it is stated by the people record and the service engagement record. What could stop it is stated by nothing, because no record says what could stop one customer's service. The result is accepted only by the service engagement record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the customer contract, sales order, service offer, service level, service system, people, obligation and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1: Element = {
  id: "5.4.1", level: 3, parent: E5_4,
  pcf_id: 20059,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("open", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: ServiceEngagement, words: "a service a customer has just agreed to" }, {
    result: proposed([{ record: ServiceEngagement }, { record: SalesOrder }], TEMPLATE_DRAFT),
    scope: proposed([{ record: CustomerContract }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ServiceEngagement }, { record: CustomerContract }], TEMPLATE_DRAFT),
    people: proposed([{ record: People }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    risks: proposed({ none: "no record says what could stop one customer's service" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomerContract, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ServiceSystem, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomerAgreementSigned },
    { kind: "event", ref: ServiceSalesOrderRecorded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand service needs", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: proposed([{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20060, name: "Review contract and agreed terms"
// APQC PCF 8.0, element 20060, definition: "Meeting with the customer, partner, and/or supplier to review the terms of the solutions contract and agree on the terms set forth."
// Ours, printed from the slots below, name: "Review the agreement on what a customer will receive and pay"
// Ours, printed from the slots below, definition: "Review the agreement on what a customer will receive and pay, so that each side knows what it promised about what a customer will receive and pay, and can hold the other to it. Who is bound is stated by the customer contract record. What each side must do is stated by the customer contract record, the service level record and the obligation record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the customer contract record. Whether it is kept is seen from the service engagement record. What follows when it is not kept is stated by the customer contract record and the service level record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the customer contract, sales order, service level and obligation records. It is held to the decision rights record. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_1: Element = {
  id: "5.4.1.1", level: 4, parent: E5_4_1,
  pcf_id: 20060,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: CustomerContract, words: "what a customer will receive and pay" }, {
    parties: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
    promises: proposed([{ record: CustomerContract }, { record: ServiceLevel }, { record: Obligation }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
    kept: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    broken: proposed([{ record: CustomerContract }, { record: ServiceLevel }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerContract, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20061, name: "Understand customer requirements and define refine approach"
// APQC PCF 8.0, element 20061, definition: "Taking the customer requirements for a solution and applying those requirements to a refined approach for service."
// Ours, printed from the slots below, name: "Settle each requirement of a customer's service"
// Ours, printed from the slots below, definition: "Settle each requirement of a customer's service, so that whoever makes a customer's service, and whoever checks it, mean the same thing by done. What must hold is stated by the service engagement record. Where it comes from is stated by the customer contract record and the relationship record. What must meet it is stated by the service engagement record. By when it must hold is stated by the service engagement record. That it holds is shown by the service engagement record. It is changed or dropped only by the proceed with change decision. Its other object is the strategy for meeting those requirements, so that the separate choices about meeting those requirements pull the same way. The goal it serves is stated by the service engagement record. What stands in the way is stated by nothing, because no record says what stands in the way of the approach. The approach chosen is stated by the service engagement record. What it chooses not to do is stated by the service offer record. Why it should work is stated by the service offer record and the relationship record. Whether it works is seen from the service engagement record. It is settled, and changed, only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement, customer contract, relationship and service offer records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_2: Element = {
  id: "5.4.1.2", level: 4, parent: E5_4_1,
  pcf_id: 20061,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ServiceEngagement, words: "a customer's service" }, {
    must_hold: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: CustomerContract }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    check: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    changed_by: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(StrategyTemplate, { of: ServiceEngagement, words: "meeting those requirements" }, {
      end: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
      obstacle: proposed({ none: "no record says what stands in the way of the approach" }, TEMPLATE_DRAFT),
      approach: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
      gives_up: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      grounds: proposed([{ record: ServiceOffer }, { record: Relationship }], TEMPLATE_DRAFT),
      progress: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20062, name: "Modify/revise and approve project plan"
// APQC PCF 8.0, element 20062, definition: "Updating the project plan to align with the new solution approach agreed upon with the customer."
// Ours, printed from the slots below, name: "Revise and approve the plan for the pieces of work in a customer's service"
// Ours, printed from the slots below, definition: "Revise and approve the plan for the pieces of work in a customer's service, so that those who work on the pieces of work in a customer's service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the service engagement record. The work that gets there is stated by the service engagement record. Who does each part is stated by the service engagement record. By when each part is done is stated by the service engagement record. The money and hours it may use are stated by the service engagement record. What it takes for granted is stated by the service offer record. Whether it is on course is seen from the service engagement record. It is approved only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and service offer records. It is held to the decision rights record. The founder performs it. It writes the service engagement record."
export const e5_4_1_3: Element = {
  id: "5.4.1.3", level: 4, parent: E5_4_1,
  pcf_id: 20062,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("revise and approve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ServiceEngagement, words: "the pieces of work in a customer's service" }, {
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    work: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    who: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    cost: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    progress: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20063, name: "Review customer business objectives"
// APQC PCF 8.0, element 20063, definition: "Aligning the customer business objectives with the agreed service delivery solution."
// Ours, printed from the slots below, name: "Review each goal for the customer's own business"
// Ours, printed from the slots below, definition: "Review each goal for the customer's own business, so that everyone working on the customer's own business can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service engagement record. The figure that shows it is stated by nothing, because a service engagement holds what the customer wants to reach and no figure for it. The date it is meant for is stated by nothing, because no record holds the date the customer means to reach it by. Who answers for it is stated by nothing, because no record names who answers for it on the customer's side. The larger goal it serves is stated by nothing, because no record holds the wider goals of a customer's business. It is set, and changed, by nothing, because the customer sets its own goals and no record names who does. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_4: Element = {
  id: "5.4.1.4", level: 4, parent: E5_4_1,
  pcf_id: 20063,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: Relationship, words: "the customer's own business" }, {
    true_when: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    measure: proposed({ none: "a service engagement holds what the customer wants to reach and no figure for it" }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record holds the date the customer means to reach it by" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for it on the customer's side" }, TEMPLATE_DRAFT),
    serves: proposed({ none: "no record holds the wider goals of a customer's business" }, TEMPLATE_DRAFT),
    settled_by: proposed({ none: "the customer sets its own goals and no record names who does" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20064, name: "Confirm environmental readiness"
// APQC PCF 8.0, element 20064, definition: "Confirming that the organization has the recourses necessary to meet the expectations for the solution for service delivery."
// Ours, printed from the slots below, name: "Make the assessment of the system a customer's service will run on"
// Ours, printed from the slots below, definition: "Make the assessment of the system a customer's service will run on, so that whether the system a customer's service will run on is good enough is known from evidence, and something is done about it. What is looked at is stated by the service system record. It is held against the service offer record and the service engagement record. The evidence is stated by the service system record. What was found is stated by the service engagement record. Who judges is stated by nothing, because no record names who judges that the system is ready for a customer. What is done about it is stated by a system part request that process 5.3.1 raises. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and service system records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_5: Element = {
  id: "5.4.1.5", level: 4, parent: E5_4_1,
  pcf_id: 20064,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ServiceSystem, words: "the system a customer's service will run on" }, {
    of: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    against: proposed([{ record: ServiceOffer }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    found: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges that the system is ready for a customer" }, TEMPLATE_DRAFT),
    next: proposed({ request: SystemPartRequest, raised_by: E5_3_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceSystem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20065, name: "Identify, select, and assign resources"
// APQC PCF 8.0, element 20065, definition: "Identifying, selecting, and assigning resources required to deliver service to the customer. Ensure that all objectives are established and met, and the all rules of engagement have been identified and communicated."
// Ours, printed from the slots below, name: "Assign the resources for each customer's service"
// Ours, printed from the slots below, definition: "Assign the resources for each customer's service, so that the work of each customer's service is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the service engagement record and the service offer record. What is there is stated by the people record and the relationship record. When it is needed is stated by the service engagement record. Where it comes from is stated by the people record and the supplier record. What it costs is stated by the service engagement record. What happens when there is not enough is stated by the cover capacity gap decision. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement, service offer, people and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_6: Element = {
  id: "5.4.1.6", level: 4, parent: E5_4_1,
  pcf_id: 20065,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceEngagement, words: "each customer's service" }, {
    what: proposed([{ record: ServiceEngagement }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    have: proposed([{ record: People }, { record: Relationship }], TEMPLATE_DRAFT),
    when: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    from: proposed([{ record: People }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    short: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: People, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver service to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20066, name: "Establish people objectives"
// APQC PCF 8.0, element 20066, definition: "Providing the workforce with a plan of action and goals necessary to provide a service. Make sure that those objectives are met."
// Ours, printed from the slots below, name: "Set each goal for each person's part in a customer's service"
// Ours, printed from the slots below, definition: "Set each goal for each person's part in a customer's service, so that everyone working on each person's part in a customer's service can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service engagement record. The figure that shows it is stated by the service engagement record. The date it is meant for is stated by the service engagement record. Who answers for it is stated by the service engagement record. The larger goal it serves is stated by the service engagement record. It is set, and changed, only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and people records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_6_1: Element = {
  id: "5.4.1.6.1", level: 5, parent: E5_4_1_6,
  pcf_id: 20066,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: ServiceEngagement, words: "each person's part in a customer's service" }, {
    true_when: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    measure: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    serves: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20067, name: "Establish engagement rules"
// APQC PCF 8.0, element 20067, definition: "Establishing guidelines for how resources engage with the customer. For example, set rules of accountability, interaction, and accommodation when engaging the customer. Resources should be polite, empathetic, and attentive."
// Ours, printed from the slots below, name: "Set the policy on how staff treat a customer during a service"
// Ours, printed from the slots below, definition: "Set the policy on how staff treat a customer during a service, so that every case of how staff treat a customer during a service is decided the same way, without asking each time. The rules are stated by the service engagement record. Whom and what they bind is stated by the service engagement record. The figures it fixes are stated by nothing, because the rules for dealing with a customer fix no figures. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from the support case record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the rules end with the service and no date is set to read them again. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_6_2: Element = {
  id: "5.4.1.6.2", level: 5, parent: E5_4_1_6,
  pcf_id: 20067,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Relationship, words: "how staff treat a customer during a service" }, {
    rules: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    binds: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    limits: proposed({ none: "the rules for dealing with a customer fix no figures" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the rules end with the service and no date is set to read them again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20068, name: "Plan for service delivery"
// APQC PCF 8.0, element 20068, definition: "Establishing a plan of action to successfully render a solution for service delivery."
// Ours, printed from the slots below, name: "Draw up the plan for delivering a customer's service and being paid for it"
// Ours, printed from the slots below, definition: "Draw up the plan for delivering a customer's service and being paid for it, so that those who work on delivering a customer's service and being paid for it reach one result by a date, and each knows their part. The result it is meant to reach is stated by the service engagement record. The work that gets there is stated by the service engagement record and the service offer record. Who does each part is stated by the service engagement record. By when each part is done is stated by the service engagement record and the customer contract record. The money and hours it may use are stated by the service engagement record. What it takes for granted is stated by the service offer record. Whether it is on course is seen from the service engagement record. It is approved only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement, customer contract and service offer records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_7: Element = {
  id: "5.4.1.7", level: 4, parent: E5_4_1,
  pcf_id: 20068,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ServiceEngagement, words: "delivering a customer's service and being paid for it" }, {
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    work: proposed([{ record: ServiceEngagement }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    who: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    dates: proposed([{ record: ServiceEngagement }, { record: CustomerContract }], TEMPLATE_DRAFT),
    cost: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    progress: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
