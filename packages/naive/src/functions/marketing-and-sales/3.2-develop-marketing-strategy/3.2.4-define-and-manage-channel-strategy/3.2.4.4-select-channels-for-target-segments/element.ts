import { E3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { CustomerJourney } from "../../../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10128, name: "Select channels for target segments"
// APQC PCF 8.0, element 10128, definition: "Choose the most pertinent marketing channel for the targeted segments (based on Determine channel fit with target segments [10127])."
// Ours, printed from the slots below, name: "Make the decision about which channel serves which target group"
// Ours, printed from the slots below, definition: "Make the decision about which channel serves which target group, so that the choice about which channel serves which target group is made once, by the one who may make it, for reasons that can be read later. The question is stated by the channel record. What could be chosen is stated by the channel record. The options are judged by the segment record and the budget record. What is known about each option is stated by the channel record. Who may decide is stated by the decision rights record. What follows from it is stated by the customer journey record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel, segment and budget records. It is held to the publication policy and marketing matrix records. The founder performs it. It writes the channel record."
export const e3_2_4_4: Element = {
  id: "3.2.4.4", level: 4, parent: E3_2_4,
  pcf_id: 10128,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Channel, words: "which channel serves which target group" }, {
    question: proposed({ record: Channel }, TEMPLATE_DRAFT),
    options: proposed({ record: Channel }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Segment }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Channel }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
