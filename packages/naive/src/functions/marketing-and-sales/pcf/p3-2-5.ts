// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3_2, E3_2_5, E3_2_5_2, E3_2_5_3, E3_2_5_4 } from "./handles.ts";
import { E13_4_1, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { KnowledgeTemplate, MetricTemplate, PerformanceTemplate, PlanTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { SitePresence } from "../../../records/types/site-presence.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChannelPerformanceComputation = owed("channel-performance", "computation", "a computation with no module yet");
const ChannelPerformance = owed("channel-performance", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ChannelCountCrossedTarget = owed("channel-count-crossed-target", "trigger", "an event with no module yet", "a channel's count crosses its target");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 20006, name: "Analyze and manage channel performance"
// APQC PCF 8.0, element 20006, definition: "Monitoring marketing and distribution efforts of all channels individually and as a network. Re-distribute or add resources to channels that perform better than expected. Purge or consolidate under-performing channels, and find more promising replacements."
// Ours, printed from the slots below, name: "Watch and improve the performance of the whole set of channels"
// Ours, printed from the slots below, definition: "Watch and improve the performance of the whole set of channels, so that where the whole set of channels falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by channel performance, which activity 3.2.5.2 computes and the site presence record. How far apart the two are is channel performance, which activity 3.2.5.4 computes. Why they differ is stated by channel performance, which activity 3.2.5.3 computes. What is done about it is stated by the channel record. It starts when a period ends or a channel's count crosses its target. It reads the channel, interaction, opportunity, campaign, marketing sitemap, goal and money summary records. The marketing and sales agent performs it. It writes the channel and site presence records. It computes channel performance."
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

// APQC PCF 8.0, element 16574, name: "Monitor and report performance"
// APQC PCF 8.0, element 16574, definition: "Tracking trends and changes in performance inside individual marketing channels and in channels collectively. Summarize and document results. Alert relevant parties about significant or unexpected deviations from expected behaviors."
// Ours, printed from the slots below, name: "Draw up the report on channel performance"
// Ours, printed from the slots below, definition: "Draw up the report on channel performance, so that its readers know how channel performance stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the channel figures. What they decide with it is stated by the channel record. The period it covers is stated by nothing, because no record says which period the channel figures cover. What it says is stated by channel performance, which activity 3.2.5.2 computes and the site presence record. Its figures come from the interaction record, the opportunity record and the money summary record. When it is due is stated by nothing, because no record says how often the channel figures are due. Who stands behind it is stated by the channel record. It starts when the channel record is written. It reads the channel, interaction, opportunity, marketing sitemap and money summary records. The marketing and sales agent performs it. It writes the site presence record. It computes channel performance."
export const e3_2_5_2: Element = {
  id: "3.2.5.2", level: 4, parent: E3_2_5,
  pcf_id: 16574,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ChannelPerformance, words: "channel performance" }, {
    readers: proposed({ none: "no record says who reads the channel figures" }, TEMPLATE_DRAFT),
    decides: proposed({ record: Channel }, TEMPLATE_DRAFT),
    period: proposed({ none: "no record says which period the channel figures cover" }, TEMPLATE_DRAFT),
    content: proposed([{ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, { record: SitePresence }], TEMPLATE_DRAFT),
    source: proposed([{ record: Interaction }, { record: Opportunity }, { record: MoneySummary }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says how often the channel figures are due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChannelPerformance, type: "computed", place: "inside", by: ChannelPerformanceComputation },
    { record: SitePresence, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16575, name: "Monitor and report events influencing factors"
// APQC PCF 8.0, element 16575, definition: "Analyzing the factors and circumstances that influence desired outcomes. Communicate core findings to relevant parties."
// Ours, printed from the slots below, name: "Gather the knowledge about what moved a channel's results"
// Ours, printed from the slots below, definition: "Gather the knowledge about what moved a channel's results, so that what was learned about what moved a channel's results is used by those who were not there. What was learned is stated by channel performance, which activity 3.2.5.3 computes. That it is so is shown by the interaction record and the campaign record. When it applies is stated by the campaign record. Who knows it is stated by the channel record. Others find it through channel performance, which activity 3.2.5.3 computes. When it stops being true is stated by nothing, because no record says when an old event stops explaining a channel's results. It starts when a period ends or a channel's count crosses its target. It reads the channel performance, interaction and campaign records. The marketing and sales agent performs it. It computes channel performance."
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
  outputs: proposed([{ record: ChannelPerformance, type: "computed", place: "inside", by: ChannelPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChannelPerformance, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Campaign, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16500, name: "Analyze channel performance"
// APQC PCF 8.0, element 16500, definition: "Conducting an analysis to review channel performance with respect to chosen metrics, benchmarks and performance targets [16573]. Compare to past performance and forecasts for the channel."
// Ours, printed from the slots below, name: "Analyze the performance of each single channel"
// Ours, printed from the slots below, definition: "Analyze the performance of each single channel, so that where each single channel falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by channel performance, which activity 3.2.5.2 computes. How far apart the two are is channel performance, which activity 3.2.5.4 computes. Why they differ is stated by channel performance, which activity 3.2.5.3 computes. What is done about it is stated by the channel record. It starts when the channel record is written. It reads the channel and channel performance records. The marketing and sales agent performs it. It computes channel performance."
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
  outputs: proposed([{ record: ChannelPerformance, type: "computed", place: "inside", by: ChannelPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 16501, name: "Develop plan for channel improvements"
// APQC PCF 8.0, element 16501, definition: "Devising a course of action to be taken to improve under-performing channels and to promote or expand channels that surpass expectations."
// Ours, printed from the slots below, name: "Develop the plan for improving, growing or closing channels"
// Ours, printed from the slots below, definition: "Develop the plan for improving, growing or closing channels, so that those who work on improving, growing or closing channels reach one result by a date, and each knows their part. The result it is meant to reach is stated by the channel record. The work that gets there is stated by nothing, because a channel has a verdict of keep or drop and no list of the work to do. Who does each part is stated by the channel record. By when each part is done is stated by nothing, because a channel has a verdict and no date by which it is acted on. The money and hours it may use are stated by the channel record. What it takes for granted is stated by nothing, because a verdict on a channel does not say what it takes for granted. Whether it is on course is seen from channel performance, which activity 3.2.5.2 computes. It is approved only by the decision rights record. It starts when the channel performance record is written. It reads the channel and channel performance records. The founder performs it. It writes the channel record."
export const e3_2_5_5: Element = {
  id: "3.2.5.5", level: 4, parent: E3_2_5,
  pcf_id: 16501,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Channel, words: "improving, growing or closing channels" }, {
    result: proposed({ record: Channel }, TEMPLATE_DRAFT),
    work: proposed({ none: "a channel has a verdict of keep or drop and no list of the work to do" }, TEMPLATE_DRAFT),
    who: proposed({ record: Channel }, TEMPLATE_DRAFT),
    dates: proposed({ none: "a channel has a verdict and no date by which it is acted on" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Channel }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a verdict on a channel does not say what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
