// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5, E5_1, E5_1_1, E5_1_1_2, E5_3_2, E5_3_4, E5_4_2 } from "./handles.ts";
import { E6_2_1 } from "../../customer-service/pcf/handles.ts";
import { E8_5_5, E8_6_1, E8_6_2, E8_6_4, E8_6_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { Governance } from "../../metamodel/head-nouns.ts";
import { EngagementMarginComputation, ServicePerformanceComputation } from "../../metamodel/owed-computations.ts";
import { DeliveryDirectionDecision, DeliveryGovernanceDecision } from "../../metamodel/owed-decisions.ts";
import { EngagementMargin, ServicePerformance } from "../../metamodel/owed-records.ts";
import { DeliverySatisfactionSurveyRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ServiceDeliveryAgent } from "../../metamodel/owed-roles.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";

// The things 5.1.1 names that have no module of their own yet: each is owed, with its kind and the reason.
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
export const e5_1_1_1: Element = {
  id: "5.1.1.1", level: 4, parent: E5_1_1,
  pcf_id: 20028,
  verb: { generic: hole("not derived yet"), content: proposed("set", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveryGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20029, name: "Manage service delivery performance"
// APQC PCF 8.0, element 20029, definition: "Conducting and implementing performance measures to ensure successful delivery of service to the customer."
export const e5_1_1_2: Element = {
  id: "5.1.1.2", level: 4, parent: E5_1_1,
  pcf_id: 20029,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure successful delivery of service to the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20030, name: "Manage service delivery development and direction"
// APQC PCF 8.0, element 20030, definition: "Providing guidance of resources to ensure that the development and direction of service delivery is in line with customer needs."
export const e5_1_1_3: Element = {
  id: "5.1.1.3", level: 4, parent: E5_1_1,
  pcf_id: 20030,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the development", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20031, name: "Solicit feedback from customer on service delivery satisfaction"
// APQC PCF 8.0, element 20031, definition: "Engaging the customer post delivery to gauge the effectiveness of services rendered in order to improve on key delivery functions going forward."
export const e5_1_1_4: Element = {
  id: "5.1.1.4", level: 4, parent: E5_1_1,
  pcf_id: 20031,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.37), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliverySatisfactionSurveyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Survey, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
