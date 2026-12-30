import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_2, E3_2_5_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ChannelPerformanceComputation, CommunicationCalendarDocument, CommunicationStrategyDocument, InternalCommunicationRequest, MarketingAndSalesAgent, MissionCommunicationRequested, StrategyBriefCommunicationRequested, VisionCommunicationRequested } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../../records/types/marketing-plan.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../../records/types/publish-terms.record.ts";
import { StrategyBrief } from "../../../../records/types/strategy-brief.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";

const MarketingPlanApproved = owed("marketing-plan-approved", "trigger", "an event with no module yet", "the period's marketing plan is approved");

// APQC PCF 8.0, element 16848, name: "Develop marketing communication strategy"
// APQC PCF 8.0, element 16848, definition: "Establishing marketing communications that deliver promotional messages, in a coordinated way, through multiple marketing channels, such as print, radio, television, direct mail, online or mobile advertising, email, social media or personal selling."
// Ours, printed from the slots below, name: "Develop the strategy for speaking to customers and the public"
// Ours, printed from the slots below, definition: "Develop the strategy for speaking to customers and the public, so that the separate choices about speaking to customers and the public pull the same way. The goal it serves is stated by the mission record, the vision record and the strategy brief record. What stands in the way is stated by nothing, because no record says what keeps the business's messages from being heard. The approach chosen is stated by the communication strategy record. What it chooses not to do is stated by the channel record. Why it should work is stated by the channel record and the marketing plan record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, marketing plan, campaign, marketing brand, marketing message, mission, vision and strategy brief records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the campaign, channel, publish terms and consent records. It raises an internal communication request. It compiles communication strategy and communication calendar."
export const e3_2_6: Element = {
  id: "3.2.6", level: 3, parent: E3_2,
  pcf_id: 16848,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CommunicationStrategyDocument, words: "speaking to customers and the public" }, {
    end: proposed([{ record: Mission }, { record: Vision }, { record: StrategyBrief }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what keeps the business's messages from being heard" }, TEMPLATE_DRAFT),
    approach: proposed({ record: CommunicationStrategyDocument }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Channel }, { record: MarketingPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Campaign, type: "stored", place: "inside" },
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
    { record: CommunicationCalendarDocument, type: "compiled", place: "inside" },
    { record: Channel, type: "stored", place: "inside" },
    { record: PublishTerms, type: "stored", place: "inside" },
    { record: InternalCommunicationRequest, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: MarketingPlan, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StrategyBrief, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: Consent, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MarketingPlanApproved },
    { kind: "request", ref: VisionCommunicationRequested },
    { kind: "request", ref: MissionCommunicationRequested },
    { kind: "request", ref: StrategyBriefCommunicationRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
