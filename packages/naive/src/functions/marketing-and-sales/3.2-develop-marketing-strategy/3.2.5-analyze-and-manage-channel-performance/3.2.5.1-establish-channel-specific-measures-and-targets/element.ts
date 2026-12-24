import { E3_2_5, E3_2_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";

// APQC PCF 8.0, element 16573, name: "Establish channel-specific measures and targets"
// APQC PCF 8.0, element 16573, definition: "Determining measurable parameters to be used for comparing the performance of different marketing channels. Decide on benchmarks and values for optimum or desired performance."
// Ours, printed from the slots below, name: "Set each metric of a channel"
// Ours, printed from the slots below, definition: "Set each metric of a channel, so that how a channel is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by nothing, because a channel says what is counted and not the question the count answers. What is measured is stated by the channel record. It is worked out by channel performance, which activity 3.2.5.2 computes. The latest reading is channel performance, which activity 3.2.5.2 computes. Later readings are compared with nothing, because no record keeps a channel's figure from before its target was set. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the channel record. It starts when a period ends or a channel's count crosses its target. It reads the channel and goal records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_5_1: Element = {
  id: "3.2.5.1", level: 4, parent: E3_2_5,
  pcf_id: 16573,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Channel, words: "a channel" }, {
    question: proposed({ none: "a channel says what is counted and not the question the count answers" }, TEMPLATE_DRAFT),
    measured: proposed({ record: Channel }, TEMPLATE_DRAFT),
    calculation: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record keeps a channel's figure from before its target was set" }, TEMPLATE_DRAFT),
    target: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to be used for comparing the performance of different marketing channels", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
