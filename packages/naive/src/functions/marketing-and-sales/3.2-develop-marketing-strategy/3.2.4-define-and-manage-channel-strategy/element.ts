import { BUSINESS } from "../../../../core/element-id.ts";
import { E3, E3_2, E3_2_5_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ChannelCapabilityRequest, ChannelPerformance, ChannelPerformanceComputation, CustomerExperienceStrategy, ExecutionRoadmapDocument, MarketingAndSalesAgent, SegmentBecamePrimary, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { CustomerJourney } from "../../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MarketingMatrix } from "../../../../records/types/marketing-matrix.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../../records/types/marketing-sitemap.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";

const ChannelPerformanceCrossedLine = owed("channel-performance-crossed-line", "trigger", "an event with no module yet", "a channel's performance crosses a line");

// APQC PCF 8.0, element 20000, name: "Define and manage channel strategy"
// APQC PCF 8.0, element 20000, definition: "Establishing all the activities needed to identify the appropriate channels to market to different customer segments as defined in Determine target segments [10117]. This involves finding channel partners, ensuring that the channels align with organizational strategy for each segment, and the final channel selection process."
// Ours, printed from the slots below, name: "Define and manage the strategy for the channels that reach customers"
// Ours, printed from the slots below, definition: "Define and manage the strategy for the channels that reach customers, so that the separate choices about the channels that reach customers pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by nothing, because no record says what keeps the business from reaching a customer group today. The approach chosen is stated by the channel record. What it chooses not to do is stated by the channel record. Why it should work is stated by the channel record and the stakeholder profile record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the segment, stakeholder profile, customer experience strategy, constraints, budget, connection, marketing message and channel performance records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel, customer journey, marketing sitemap and request records. It raises a channel capability request. It compiles execution roadmap."
export const e3_2_4: Element = {
  id: "3.2.4", level: 3, parent: E3_2,
  pcf_id: 20000,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("define and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "the channels that reach customers" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what keeps the business from reaching a customer group today" }, TEMPLATE_DRAFT),
    approach: proposed({ record: Channel }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Channel }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CustomerJourney, type: "stored", place: "inside" },
    { record: MarketingSitemap, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: ExecutionRoadmapDocument, type: "compiled", place: "inside" },
    { record: ChannelCapabilityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: MarketingMatrix, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentBecamePrimary },
    { kind: "event", ref: ChannelPerformanceCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify the appropriate channels to market to different customer segments as defined in Determine target segments", DEFINITION_CUE, 0.77, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
