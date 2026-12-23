import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E3_3, E3_3_4_6 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MissionCommunicationRequested, PromotionPerformance, PromotionPerformanceComputation, PublishGateControl, StrategyBriefCommunicationRequested } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../../records/types/marketing-plan.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../../records/types/publish-terms.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";

const CampaignNamedInPlan = owed("campaign-named-in-plan", "trigger", "an event with no module yet", "the marketing plan names a campaign");
const CampaignDailyReviewDue = owed("campaign-daily-review-due", "trigger", "a schedule with no module yet", "the daily review falls due while a campaign is open");

// APQC PCF 8.0, element 20010, name: "Develop and manage promotional activities"
// APQC PCF 8.0, element 20010, definition: "Conceptualizing, testing, and executing product/service/brand promotions. Once a promotion has launched, this process continues as the organization tweaks parts of the promotion or chooses to use ideas or lessons learned during the promotion in future activities. The promotion's performance according to organizational measures is also evaluated in this process. Determine early on whether you need third party help with promotion. Purchase lists, consult with social media experts, hire seasonal staff, or pay for additional research."
// Ours, printed from the slots below, name: "Develop and manage the program for promoting the business's offer"
// Ours, printed from the slots below, definition: "Develop and manage the program for promoting the business's offer, so that the separate work on promoting the business's offer adds up to one lasting benefit. The benefit it serves is stated by the marketing plan record and the goal record. The work it holds together is stated by the campaign record. Who takes part is stated by the channel record. The rules it runs by are stated by the publication policy record. The money it may use is stated by the campaign record and the budget record. Whether the benefit comes is seen from promotion performance, which activity 3.3.4.6 computes. It is changed or ended only by the decision rights record. It starts when the marketing plan names a campaign, Strategy asks to communicate the mission, Strategy asks to communicate the strategy brief or the daily review falls due while a campaign is open. It reads the marketing plan, price list, segment, channel, marketing brand, publish terms, interaction, opportunity, goal and budget records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign and marketing message records. It computes promotion performance."
export const e3_3_4: Element = {
  id: "3.3.4", level: 3, parent: E3_3,
  pcf_id: 20010,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Campaign, words: "promoting the business's offer" }, {
    benefit: proposed([{ record: MarketingPlan }, { record: Goal }], TEMPLATE_DRAFT),
    work: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    members: proposed({ record: Channel }, TEMPLATE_DRAFT),
    rules: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Campaign }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Campaign, type: "stored", place: "inside" },
    { record: MarketingMessage, type: "stored", place: "inside" },
    { record: PromotionPerformance, type: "computed", place: "inside", by: PromotionPerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Channel, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublishGateControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CampaignNamedInPlan },
    { kind: "request", ref: MissionCommunicationRequested },
    { kind: "request", ref: StrategyBriefCommunicationRequested },
    { kind: "schedule", ref: CampaignDailyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
