// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_2_2_4, E3_2_5_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BrandPerformanceComputation = owed("brand-performance", "computation", "a computation with no module yet");
const ChannelPerformanceComputation = owed("channel-performance", "computation", "a computation with no module yet");
const PricingStrategyDecision = owed("pricing-strategy", "decision", "a decision kind with no module yet", "pricing strategy");

// APQC PCF 8.0, element 21615, name: "Develop marketing strategy"
// APQC PCF 8.0, element 21615, definition: "Charting a strategic course for marketing products/services. This will include defining the value proposition, creating a mechanism for pricing, and determining the right mix of marketing channels. Create a specific positioning and branding for the organization's offerings. Enlist marketing head to lead, with inputs from the business development and sales functions."
// Ours, printed from the slots below, name: "Develop the strategy for marketing"
// Ours, printed from the slots below, definition: "Develop the strategy for marketing, so that the separate choices about marketing pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the competitor record. The approach chosen is stated by the marketing message record, the channel record and the pricing strategy decision. What it chooses not to do is stated by the segment record. Why it should work is stated by the market study record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes and brand performance, which activity 3.2.2.4 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition changes, the mission changes, the values change, a primary segment changes, a mention arrives, validation pricing is accepted, a product is added, an offer is added, costs move past a line, a segment becomes primary, a channel's performance crosses a line, a period ends, a channel's count crosses its target, the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission, Strategy asks to communicate the strategy brief, repeat customers cross a line the founder set or the loyalty program's review falls due. It reads the value proposition, validation problem, validation interview, validation feedback, values, validation pricing, product, service offer, competitor, business model, stakeholder profile, customer experience strategy, constraints, budget, connection, opportunity, goal, marketing plan, campaign, mission, vision, strategy brief, relationship, sales order, segment, obligation, customer measures and money summary records. It is held to the typeface and image licences, marketing matrix, consent, publication policy and decision rights records and the rule that only a person approves public words. The marketing and sales agent performs it. It writes the marketing message, marketing brand, marketing design system, customer journey, marketing sitemap, site presence, channel, publish terms, loyalty program, customer account and interaction records. It records the pricing strategy decision. It raises a validation interviews request, a channel capability request, an internal communication request and a compliance obligation request. It computes brand performance, pricing analysis, channel performance and loyalty performance. It compiles execution roadmap, communication strategy and communication calendar."
export const e3_2: Element = {
  id: "3.2", level: 2, parent: E3,
  pcf_id: 21615,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: MarketingPlan, words: "marketing" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    approach: proposed([{ record: MarketingMessage }, { record: Channel }, { decision: PricingStrategyDecision }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Segment }, TEMPLATE_DRAFT),
    grounds: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, { computed: BrandPerformanceComputation, from: E3_2_2_4 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
