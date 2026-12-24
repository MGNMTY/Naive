import { E3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformance, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";

// APQC PCF 8.0, element 20002, name: "Establish channel objectives"
// APQC PCF 8.0, element 20002, definition: "Identifying the role that each chosen marketing channels plays in the larger distribution network with respect to the organizational marketing strategy. Determine intermediary costs for shipping, handling, transporting, warehousing, insurance and marketing that incur and accumulate in the distribution channel."
// Ours, printed from the slots below, name: "Set each goal for a channel"
// Ours, printed from the slots below, definition: "Set each goal for a channel, so that everyone working on a channel can tell what is meant to become true, and whether it has. What is true once it is met is stated by the channel record. The figure that shows it is stated by the channel record. The date it is meant for is stated by nothing, because a channel has no date by which its aim must be met. Who answers for it is stated by the channel record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel and channel performance records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_2: Element = {
  id: "3.2.4.2", level: 4, parent: E3_2_4,
  pcf_id: 20002,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Channel, words: "a channel" }, {
    true_when: proposed({ record: Channel }, TEMPLATE_DRAFT),
    measure: proposed({ record: Channel }, TEMPLATE_DRAFT),
    due: proposed({ none: "a channel has no date by which its aim must be met" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Channel }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
