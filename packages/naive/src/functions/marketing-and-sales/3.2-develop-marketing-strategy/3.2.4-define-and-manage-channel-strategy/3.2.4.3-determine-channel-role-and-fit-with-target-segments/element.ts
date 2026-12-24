import { E3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10127, name: "Determine channel role and fit with target segments"
// APQC PCF 8.0, element 10127, definition: "Analyze the various channels for their relevance to the targeted segments. Identify the channel that can effectively market to the targeted customers in regard to the drives, desires, and characteristics of these populations, their uptake, extent of engagement, frequency of use, and effectiveness in communicating."
// Ours, printed from the slots below, name: "Carry out the assessment of a channel's fit with a target group"
// Ours, printed from the slots below, definition: "Carry out the assessment of a channel's fit with a target group, so that whether a channel's fit with a target group is good enough is known from evidence, and something is done about it. What is looked at is stated by the channel record. It is held against the segment record and the stakeholder profile record. The evidence is stated by the channel record. What was found is stated by the channel record. Who judges is stated by the decision rights record. What is done about it is stated by the channel record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel, segment and stakeholder profile records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_3: Element = {
  id: "3.2.4.3", level: 4, parent: E3_2_4,
  pcf_id: 10127,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Channel, words: "a channel's fit with a target group" }, {
    of: proposed({ record: Channel }, TEMPLATE_DRAFT),
    against: proposed([{ record: Segment }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Channel }, TEMPLATE_DRAFT),
    found: proposed({ record: Channel }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
