// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5, E5_1, E5_1_1, E5_1_1_2, E5_1_1_4, E5_3_2, E5_3_4, E5_4_2 } from "./handles.ts";
import { E6_2_1 } from "../../customer-service/pcf/handles.ts";
import { E8_5_5, E8_6_1, E8_6_2, E8_6_4, E8_6_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, FeedbackTemplate, Governance, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";

// The things 5.1.1 names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementMarginComputation = owed("engagement-margin", "computation", "a computation with no module yet");
const ProductSatisfactionComputation = owed("product-satisfaction", "computation", "a computation with no module yet");
const ServicePerformanceComputation = owed("service-performance", "computation", "a computation with no module yet");
const DeliveryDirectionDecision = owed("delivery-direction", "decision", "a decision kind with no module yet", "delivery direction");
const DeliveryGovernanceDecision = owed("delivery-governance", "decision", "a decision kind with no module yet", "delivery governance");
const EngagementMargin = owed("engagement-margin", "record-type", "a derived record type with no module yet");
const ServicePerformance = owed("service-performance", "record-type", "a derived record type with no module yet");
const ServiceRun = owed("service-run", "record-type", "the function views name it; its schema is not built");
const DeliverySatisfactionSurveyRequest = owed("delivery-satisfaction-survey", "request", "a request kind with no module yet", "delivery satisfaction survey");
const RemedyRequest = owed("remedy", "request", "a request kind with no module yet", "remedy");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ScopeChange = owed("scope-change", "decision", "a decision kind with no module yet");
const DeliverableSignOff = owed("deliverable-sign-off", "decision", "a decision kind with no module yet");
const OfferChange = owed("offer-change", "decision", "a decision kind with no module yet");
const DeliveryDirection = owed("delivery-direction", "decision", "a decision kind with no module yet");
const DeliveryGovernance = owed("delivery-governance", "decision", "a decision kind with no module yet");
const Remedy = owed("remedy", "request", "a request kind with no module yet");
const DeliveryLead = owed("delivery-lead", "role", "a role with no module below the functions yet");
const OfferApproved = owed("service-offer-approved", "trigger", "an event with no module yet", "a service offer is first approved");
const ReviewDue = owed("governance-review-due", "trigger", "a schedule with no module yet", "a governance review falls due");
const ShortfallPattern = owed("shortfall-pattern", "trigger", "an event with no module yet", "shortfalls form a pattern");
const ServiceDelivery = { of: E5, words: "service delivery" };

// APQC PCF 8.0, element 20027, name: "Establish service delivery governance"
// APQC PCF 8.0, element 20027, definition: "Establishing service delivery governance through a system that manages performance, development, and direction. Allow for customer feedback on delivery satisfaction."
// Ours, printed from the slots below, name: "Establish the governance of service delivery"
// Ours, printed from the slots below, definition: "Establish the governance of service delivery, so that decisions about service delivery are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the scope change decision, the deliverable sign off decision, the offer change decision and the delivery direction decision. Who holds each decision is stated by the decision rights record. Each decision is held to the service level record that activity 5.1.1.2 writes. Whether the rules are kept is seen from service performance, which process 5.3.4 computes. A broken rule is answered by a remedy request that process 5.3.4 raises. The governance itself changes only by the delivery governance decision. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the service offer, service engagement, goal, spend register, timesheet and survey records. It is held to the decision rights record. The delivery lead performs it. It writes the service level record. It computes engagement margin."
export const e5_1_1: Element = {
  id: "5.1.1", level: 3, parent: E5_1,
  pcf_id: 20027,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: objectOf(Governance, ServiceDelivery, {
    decisions: proposed([{ decision: ScopeChange }, { decision: DeliverableSignOff }, { decision: OfferChange }, { decision: DeliveryDirection }], VIEW_DRAFT),
    rights: proposed({ record: DecisionRights }, VIEW_DRAFT),
    rules: proposed({ record: ServiceLevel, writer: E5_1_1_2 }, VIEW_DRAFT),
    watching: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, VIEW_DRAFT),
    remedy: proposed({ request: Remedy, raised_by: E5_3_4 }, VIEW_DRAFT),
    amendment: proposed({ decision: DeliveryGovernance }, VIEW_DRAFT),
  }),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: EngagementMargin, type: "computed", place: "inside", by: EngagementMarginComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: Survey, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: DeliveryLead, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: OfferApproved }, { kind: "schedule", ref: ReviewDue }, { kind: "event", ref: ShortfallPattern }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20028, name: "Set up and maintain service delivery governance and management system"
// APQC PCF 8.0, element 20028, definition: "Providing a system for which to manage customer needs and a structure for which to facilitate service delivery to fulfill those needs."
// Ours, printed from the slots below, name: "Make the decision about who may approve extra work, sign off finished work and change a service"
// Ours, printed from the slots below, definition: "Make the decision about who may approve extra work, sign off finished work and change a service, so that the choice about who may approve extra work, sign off finished work and change a service is made once, by the one who may make it, for reasons that can be read later. The question is stated by the delivery governance decision. What could be chosen is stated by the delivery governance decision. The options are judged by the goal record. What is known about each option is stated by the service offer record. Who may decide is stated by the decision rights record. What follows from it is stated by the delivery governance decision. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the goal and service offer records. It is held to the decision rights record. The founder performs it. It records the delivery governance decision."
export const e5_1_1_1: Element = {
  id: "5.1.1.1", level: 4, parent: E5_1_1,
  pcf_id: 20028,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: E5_1_1, words: "who may approve extra work, sign off finished work and change a service" }, {
    question: proposed({ decision: DeliveryGovernanceDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: DeliveryGovernanceDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: DeliveryGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20029, name: "Manage service delivery performance"
// APQC PCF 8.0, element 20029, definition: "Conducting and implementing performance measures to ensure successful delivery of service to the customer."
// Ours, printed from the slots below, name: "Manage the performance of each service offered"
// Ours, printed from the slots below, definition: "Manage the performance of each service offered, so that where each service offered falls short is seen while there is still time to act. What was expected is stated by the service level record. What happened is stated by service performance, which process 5.3.4 computes and engagement margin, which activity 5.1.1.2 computes. How far apart the two are is service performance, which process 5.3.4 computes. Why they differ is stated by the service run record. What is done about it is stated by the delivery direction decision and a remedy request that process 5.3.4 raises. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the service offer, service engagement, service performance, spend register and timesheet records. It is held to the decision rights record. The service delivery agent performs it. It writes the service level record. It computes engagement margin."
export const e5_1_1_2: Element = {
  id: "5.1.1.2", level: 4, parent: E5_1_1,
  pcf_id: 20029,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceOffer, words: "each service offered" }, {
    expected: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    happened: proposed([{ computed: ServicePerformanceComputation, from: E5_3_4 }, { computed: EngagementMarginComputation, from: E5_1_1_2 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ServiceRun }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: DeliveryDirectionDecision }, { request: RemedyRequest, raised_by: E5_3_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: EngagementMargin, type: "computed", place: "inside", by: EngagementMarginComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServicePerformance, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure successful delivery of service to the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20030, name: "Manage service delivery development and direction"
// APQC PCF 8.0, element 20030, definition: "Providing guidance of resources to ensure that the development and direction of service delivery is in line with customer needs."
// Ours, printed from the slots below, name: "Make the decision about which services to grow, change or retire"
// Ours, printed from the slots below, definition: "Make the decision about which services to grow, change or retire, so that the choice about which services to grow, change or retire is made once, by the one who may make it, for reasons that can be read later. The question is stated by the delivery direction decision. What could be chosen is stated by the service offer record. The options are judged by the goal record. What is known about each option is stated by service performance, which process 5.3.4 computes, engagement margin, which activity 5.1.1.2 computes and the survey response record. Who may decide is stated by the decision rights record. What follows from it is stated by the delivery direction decision. It starts when the engagement margin record is written. It reads the goal, service offer, service performance, engagement margin and survey records. It is held to the decision rights record. The founder performs it. It records the delivery direction decision."
export const e5_1_1_3: Element = {
  id: "5.1.1.3", level: 4, parent: E5_1_1,
  pcf_id: 20030,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ServiceOffer, words: "which services to grow, change or retire" }, {
    question: proposed({ decision: DeliveryDirectionDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ServicePerformanceComputation, from: E5_3_4 }, { computed: EngagementMarginComputation, from: E5_1_1_2 }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: DeliveryDirectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryDirectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServicePerformance, place: "inside" },
    { record: EngagementMargin, place: "inside" },
    { record: Survey, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the development", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20031, name: "Solicit feedback from customer on service delivery satisfaction"
// APQC PCF 8.0, element 20031, definition: "Engaging the customer post delivery to gauge the effectiveness of services rendered in order to improve on key delivery functions going forward."
// Ours, printed from the slots below, name: "Ask for the feedback on a service a customer has just received"
// Ours, printed from the slots below, definition: "Ask for the feedback on a service a customer has just received, so that what people think of a service a customer has just received changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by a delivery satisfaction survey request that activity 5.1.1.4 raises and the service engagement record. What they said is stated by the survey response record. What it adds up to is stated by product satisfaction, which activity 6.5.3.4 computes. What was done with it is stated by the delivery direction decision. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the service engagement and survey records. It is held to the decision rights record. The service delivery agent performs it. It raises a delivery satisfaction survey request."
export const e5_1_1_4: Element = {
  id: "5.1.1.4", level: 4, parent: E5_1_1,
  pcf_id: 20031,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.37), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ServiceEngagement, words: "a service a customer has just received" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed([{ request: DeliverySatisfactionSurveyRequest, raised_by: E5_1_1_4 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ProductSatisfactionComputation }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DeliveryDirectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliverySatisfactionSurveyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Survey, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
