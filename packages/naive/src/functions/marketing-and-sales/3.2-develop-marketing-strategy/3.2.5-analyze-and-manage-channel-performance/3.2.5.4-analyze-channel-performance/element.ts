import { E3_2_5, E3_2_5_2, E3_2_5_3, E3_2_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformance, ChannelPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

// APQC PCF 8.0, element 16500, name: "Analyze channel performance"
// APQC PCF 8.0, element 16500, definition: "Conducting an analysis to review channel performance with respect to chosen metrics, benchmarks and performance targets [16573]. Compare to past performance and forecasts for the channel."
// Ours, printed from the slots below, name: "Analyze the performance of each single channel"
// Ours, printed from the slots below, definition: "Analyze the performance of each single channel, so that where each single channel falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by channel performance, which activity 3.2.5.2 computes. How far apart the two are is channel performance, which activity 3.2.5.4 computes. Why they differ is stated by channel performance, which activity 3.2.5.3 computes. What is done about it is stated by the channel record. It starts when the channel record is written. It reads the channel, metric, metric reading and channel performance records. The marketing and sales agent performs it. It writes the decision record record. It computes channel performance."
export const e3_2_5_4: Element = {
  id: "3.2.5.4", level: 4, parent: E3_2_5,
  pcf_id: 16500,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Channel, words: "each single channel" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_4 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_3 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ChannelPerformance, type: "computed", place: "inside", by: ChannelPerformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
