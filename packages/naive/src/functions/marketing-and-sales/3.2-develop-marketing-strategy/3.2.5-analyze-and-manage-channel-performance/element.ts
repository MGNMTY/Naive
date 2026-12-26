import { E13_4_1, E13_8_10 } from "../../../capabilities/handles.ts";
import { E3_2, E3_2_5_2, E3_2_5_3, E3_2_5_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { ChannelPerformance, ChannelPerformanceComputation, MarketingAndSalesAgent, PeriodEnded } from "../../../shared/owed.ts";
import { E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { MarketingSitemap } from "../../../../records/types/marketing-sitemap.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { SitePresence } from "../../../../records/types/site-presence.record.ts";

const ChannelCountCrossedTarget = owed("channel-count-crossed-target", "trigger", "an event with no module yet", "a channel's count crosses its target");

// APQC PCF 8.0, element 20006, name: "Analyze and manage channel performance"
// APQC PCF 8.0, element 20006, definition: "Monitoring marketing and distribution efforts of all channels individually and as a network. Re-distribute or add resources to channels that perform better than expected. Purge or consolidate under-performing channels, and find more promising replacements."
// Ours, printed from the slots below, name: "Watch and improve the performance of the whole set of channels"
// Ours, printed from the slots below, definition: "Watch and improve the performance of the whole set of channels, so that where the whole set of channels falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by channel performance, which activity 3.2.5.2 computes and the site presence record. How far apart the two are is channel performance, which activity 3.2.5.4 computes. Why they differ is stated by channel performance, which activity 3.2.5.3 computes. What is done about it is stated by the channel record. It starts when a period ends or a channel's count crosses its target. It reads the channel, interaction, opportunity, campaign, marketing sitemap, goal, money summary, metric and metric reading records. The marketing and sales agent performs it. It writes the channel, decision record and site presence records. It computes channel performance."
export const e3_2_5: Element = {
  id: "3.2.5", level: 3, parent: E3_2,
  pcf_id: 20006,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("watch and improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Channel, words: "the whole set of channels" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, { record: SitePresence }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_4 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_3 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ChannelPerformance, type: "computed", place: "inside", by: ChannelPerformanceComputation },
    { record: SitePresence, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ChannelCountCrossedTarget },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
