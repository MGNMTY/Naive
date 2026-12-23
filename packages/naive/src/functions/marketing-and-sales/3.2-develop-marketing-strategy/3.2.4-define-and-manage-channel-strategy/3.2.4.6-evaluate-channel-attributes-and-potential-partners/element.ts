import { E3_2_4, E3_2_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformance, ChannelPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10126, name: "Evaluate channel attributes and potential partners"
// APQC PCF 8.0, element 10126, definition: "Assessing the attributes of all marketing channels, and evaluating the key partners in those channels. Closely examine the various characteristics of all available marketing channels such as the cost of using them, durability of impact, applicability to the organization's products/services, turn-around time, involvement of middlemen, and conversion rate. Analyze key partners in the marketing channels including those who have been associated with the organization; evaluate their capabilities, the scale and scope of their operations, quality of support provided, etc."
// Ours, printed from the slots below, name: "Carry out the assessment of each available channel"
// Ours, printed from the slots below, definition: "Carry out the assessment of each available channel, so that whether each available channel is good enough is known from evidence, and something is done about it. What is looked at is stated by the channel record. It is held against the segment record and the budget record. The evidence is stated by channel performance, which activity 3.2.5.2 computes. What was found is stated by the channel record. Who judges is stated by the decision rights record. What is done about it is stated by the channel record. Its other object is the assessment of each partner who could run a channel, so that whether each partner who could run a channel is good enough is known from evidence, and something is done about it. What is looked at is stated by the partner record and the channel record. It is held against nothing, because no record says what a channel partner must be able to do. The evidence is stated by the partner record. What was found is stated by the channel record. Who judges is stated by nothing, because no record names who judges a partner before one is chosen. What is done about it is stated by the channel record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel and channel performance records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_6: Element = {
  id: "3.2.4.6", level: 4, parent: E3_2_4,
  pcf_id: 10126,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Channel, words: "each available channel" }, {
    of: proposed({ record: Channel }, TEMPLATE_DRAFT),
    against: proposed([{ record: Segment }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    found: proposed({ record: Channel }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AssessmentTemplate, { of: Partner, words: "each partner who could run a channel" }, {
      of: proposed([{ record: Partner }, { record: Channel }], TEMPLATE_DRAFT),
      against: proposed({ none: "no record says what a channel partner must be able to do" }, TEMPLATE_DRAFT),
      evidence: proposed({ record: Partner }, TEMPLATE_DRAFT),
      found: proposed({ record: Channel }, TEMPLATE_DRAFT),
      by: proposed({ none: "no record names who judges a partner before one is chosen" }, TEMPLATE_DRAFT),
      next: proposed({ record: Channel }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
