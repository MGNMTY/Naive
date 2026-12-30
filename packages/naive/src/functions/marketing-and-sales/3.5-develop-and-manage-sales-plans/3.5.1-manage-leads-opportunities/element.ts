import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_5 } from "../../../capabilities/handles.ts";
import { E3, E3_1_2, E3_4_1, E3_5, E3_5_7, E3_5_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { SalesOpportunity } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ContactingAPartyIsAPersonsActControl, MarketingAndSalesAgent, NoContactDetailsInAnyRecordControl, Pipeline, PipelineComputation, SalesResourceAllocationDecision, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const LeadArrived = owed("lead-arrived", "trigger", "an event with no module yet", "a lead arrives, inbound, from a campaign or by referral");
const PipelineReviewDue = owed("pipeline-review-due", "trigger", "a schedule with no module yet", "the daily or weekly pipeline review falls due");

// APQC PCF 8.0, element 10182, name: "Manage leads/opportunities"
// APQC PCF 8.0, element 10182, definition: "Generating leads of prospective customers to grow the organization's business. Identify viable customers based on customer and market research. Discover leads through IT applications, cold calling, reference/network development, or other sales and business development techniques. Employ a scoring model qualify the prospective customers into leads, and prioritize them."
// Ours, printed from the slots below, name: "Manage each sales opportunity with possible buyers"
// Ours, printed from the slots below, definition: "Manage each sales opportunity with possible buyers, so that the business spends its selling time on the sales to possible buyers it can win and wants to win. Who may buy is stated by the opportunity record and the relationship record. What they want to solve is stated by the opportunity record. What is offered, and at what price, is stated by the opportunity record and the product record. Who decides on their side, and by when, is stated by the opportunity record. Its likelihood is stated by the opportunity record. What it is worth to the business is stated by the opportunity record. What happens next is stated by the opportunity record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the stakeholder profile, segment, campaign, channel, relationship, product, competitor, goal and people records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity, relationship, interaction and decision record records. It records the sales resource allocation decision. It computes pipeline."
export const e3_5_1: Element = {
  id: "3.5.1", level: 3, parent: E3_5,
  pcf_id: 10182,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SalesOpportunity, { of: Opportunity, words: "possible buyers" }, {
    customer: proposed([{ record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    offer: proposed([{ record: Opportunity }, { record: Product }], TEMPLATE_DRAFT),
    buyer: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    chance: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Opportunity, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: Pipeline, type: "computed", place: "inside", by: PipelineComputation },
    { record: SalesResourceAllocationDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ContactingAPartyIsAPersonsActControl, source: E3 },
    { ref: NoContactDetailsInAnyRecordControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LeadArrived },
    { kind: "schedule", ref: PipelineReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_7,"kind":"input"},{"to":E3_5_8,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
