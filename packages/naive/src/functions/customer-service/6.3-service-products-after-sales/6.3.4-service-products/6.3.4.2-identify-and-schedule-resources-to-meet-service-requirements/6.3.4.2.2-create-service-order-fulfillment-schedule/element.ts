import { E6_3_4_2 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceScheduleDocument } from "../../../../../shared/owed.ts";
import { ServiceEngagement } from "../../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10328, name: "Create service order fulfillment schedule"
// APQC PCF 8.0, element 10328, definition: "Designing a detailed summary of customer service order requirements, along with information concerning the timing and duration for these services. Categorize the customer needs. Monitor the services delivered."
// Ours, printed from the slots below, name: "Draw up the schedule for service orders over the coming weeks"
// Ours, printed from the slots below, definition: "Draw up the schedule for service orders over the coming weeks, so that everyone and everything service orders over the coming weeks needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the support case record and the service schedule record. When each item starts and ends is stated by the service schedule record. Who and what each item needs is stated by the service schedule record and the team plan record. What must come before what is stated by the service schedule record. What gives way when two collide is stated by the support case record. An item is moved by nothing, because no record says who may move a service order. It starts when the support case record is written. It reads the support case, team plan and service engagement records. It is held to the support policy record. The customer service agent performs it. It compiles service schedule."
export const e6_3_4_2_2: Element = {
  id: "6.3.4.2.2", level: 5, parent: E6_3_4_2,
  pcf_id: 10328,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: SupportCase, words: "service orders over the coming weeks" }, {
    items: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    times: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceScheduleDocument }, { record: TeamPlan }], TEMPLATE_DRAFT),
    order: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may move a service order" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceScheduleDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
