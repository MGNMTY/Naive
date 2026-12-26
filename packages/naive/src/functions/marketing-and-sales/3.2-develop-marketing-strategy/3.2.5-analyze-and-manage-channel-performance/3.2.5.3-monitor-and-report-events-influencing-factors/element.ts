import { E3_2_5, E3_2_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformance, ChannelPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

// APQC PCF 8.0, element 16575, name: "Monitor and report events influencing factors"
// APQC PCF 8.0, element 16575, definition: "Analyzing the factors and circumstances that influence desired outcomes. Communicate core findings to relevant parties."
// Ours, printed from the slots below, name: "Gather the knowledge about what moved a channel's results"
// Ours, printed from the slots below, definition: "Gather the knowledge about what moved a channel's results, so that what was learned about what moved a channel's results is used by those who were not there. What was learned is stated by channel performance, which activity 3.2.5.3 computes. That it is so is shown by the interaction record and the campaign record. When it applies is stated by the campaign record. Who knows it is stated by the channel record. Others find it through channel performance, which activity 3.2.5.3 computes. When it stops being true is stated by nothing, because no record says when an old event stops explaining a channel's results. It starts when a period ends or a channel's count crosses its target. It reads the channel performance, channel, interaction, campaign and metric reading records. The marketing and sales agent performs it. It writes the channel record. It computes channel performance."
export const e3_2_5_3: Element = {
  id: "3.2.5.3", level: 4, parent: E3_2_5,
  pcf_id: 16575,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: ChannelPerformance, words: "what moved a channel's results" }, {
    learned: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_3 }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: Interaction }, { record: Campaign }], TEMPLATE_DRAFT),
    applies: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    holder: proposed({ record: Channel }, TEMPLATE_DRAFT),
    reached: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_3 }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when an old event stops explaining a channel's results" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: ChannelPerformance, type: "computed", place: "inside", by: ChannelPerformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChannelPerformance, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
