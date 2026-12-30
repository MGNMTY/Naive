import { E3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, TradeCalendarDocument } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 11522, name: "Develop promotional and category management calendars (trade marketing calendars)"
// APQC PCF 8.0, element 11522, definition: "Combining scheduled promotional, category management and trade marketing events into unified timetables. Update the calendars. Register new events."
// Ours, printed from the slots below, name: "Build the schedule for promotions and events run with resellers"
// Ours, printed from the slots below, definition: "Build the schedule for promotions and events run with resellers, so that everyone and everything promotions and events run with resellers needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the campaign record. When each item starts and ends is stated by the campaign record and the trade calendar record. Who and what each item needs is stated by the campaign record. What must come before what is stated by nothing, because no record says which promotion must come before another. What gives way when two collide is stated by nothing, because no record says what gives way when two promotions collide. An item is moved only by the decision rights record. It starts when a partner channel is selected or a major customer is named. It reads the campaign record. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the campaign record. It compiles trade calendar."
export const e3_4_2_10: Element = {
  id: "3.4.2.10", level: 4, parent: E3_4_2,
  pcf_id: 11522,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Campaign, words: "promotions and events run with resellers" }, {
    items: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    times: proposed([{ record: Campaign }, { record: TradeCalendarDocument }], TEMPLATE_DRAFT),
    uses: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which promotion must come before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when two promotions collide" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TradeCalendarDocument, type: "compiled", place: "inside" },
    { record: Campaign, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Campaign, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
