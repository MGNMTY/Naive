import { BUSINESS } from "../../../../core/element-id.ts";
import { E6_2_1 } from "../../../customer-service/handles.ts";
import { E8_5_5, E8_6_1, E8_6_2, E8_6_4, E8_6_5, E8_7_6, E8_7_8 } from "../../../it/handles.ts";
import { type Element, hole, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5, E5_1, E5_1_1_2, E5_3_2, E5_3_4, E5_4_2 } from "../../handles.ts";
import { EngagementMargin, EngagementMarginComputation, ServicePerformanceComputation } from "../../../shared/owed.ts";
import { E4_4_4 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";

const ServiceDelivery = { of: E5, words: "service delivery" };
const ScopeChange = owed("scope-change", "decision", "a decision kind with no module yet");
const DeliverableSignOff = owed("deliverable-sign-off", "decision", "a decision kind with no module yet");
const OfferChange = owed("offer-change", "decision", "a decision kind with no module yet");
const DeliveryDirection = owed("delivery-direction", "decision", "a decision kind with no module yet");
const Remedy = owed("remedy", "request", "a request kind with no module yet");
const DeliveryGovernance = owed("delivery-governance", "decision", "a decision kind with no module yet");
const DeliveryLead = owed("delivery-lead", "role", "a role with no module below the functions yet");
const OfferApproved = owed("service-offer-approved", "trigger", "an event with no module yet", "a service offer is first approved");
const ReviewDue = owed("governance-review-due", "trigger", "a schedule with no module yet", "a governance review falls due");
const ShortfallPattern = owed("shortfall-pattern", "trigger", "an event with no module yet", "shortfalls form a pattern");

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
