import { E3_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CommunicationCalendarDocument, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";

// APQC PCF 8.0, element 16849, name: "Develop customer communication calendar"
// APQC PCF 8.0, element 16849, definition: "Timing and scheduling the delivery of marketing messages to maximize their impact on customer purchasing behavior. Integrate individual messages to larger marketing campaigns and to seasonal purchasing patterns."
// Ours, printed from the slots below, name: "Draw up the schedule for customer communication"
// Ours, printed from the slots below, definition: "Draw up the schedule for customer communication, so that everyone and everything customer communication needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the communication calendar record. When each item starts and ends is stated by the campaign record. Who and what each item needs is stated by the campaign record. What must come before what is stated by nothing, because no record says which message must go out before which. What gives way when two collide is stated by nothing, because no record says which message gives way when two fall together. An item is moved only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the campaign and marketing plan records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the campaign record. It compiles communication calendar."
export const e3_2_6_1: Element = {
  id: "3.2.6.1", level: 4, parent: E3_2_6,
  pcf_id: 16849,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: CommunicationCalendarDocument, words: "customer communication" }, {
    items: proposed({ record: CommunicationCalendarDocument }, TEMPLATE_DRAFT),
    times: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    uses: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which message must go out before which" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which message gives way when two fall together" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Campaign, type: "stored", place: "inside" },
    { record: CommunicationCalendarDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: MarketingPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to maximize their impact on customer purchasing behavior", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
