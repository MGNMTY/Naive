import { E3_3_4, E3_3_4_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PromotionPerformance, PromotionPerformanceComputation } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";

// APQC PCF 8.0, element 10170, name: "Evaluate promotional performance metrics"
// APQC PCF 8.0, element 10170, definition: "Evaluating the success of promotional programs through metrics that track the impact of these activities. Examine the performance of promotional activities. Measure the success of these programs through metrics representative of customer uptake, market penetration, sustenance of impact created, revenue growth through offerings marketed, etc. Measure through primary data collection. Analyze through various statistical techniques to generate insights."
// Ours, printed from the slots below, name: "Evaluate the performance of each promotion"
// Ours, printed from the slots below, definition: "Evaluate the performance of each promotion, so that where each promotion falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by the campaign record, the interaction record and the opportunity record. How far apart the two are is promotion performance, which activity 3.3.4.6 computes. Why they differ is stated by nothing, because no record says why a promotion did better or worse than hoped. What is done about it is stated by the campaign record. It starts when the campaign record is written. It reads the campaign, interaction, opportunity and goal records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It computes promotion performance."
export const e3_3_4_6: Element = {
  id: "3.3.4.6", level: 4, parent: E3_3_4,
  pcf_id: 10170,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Campaign, words: "each promotion" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Campaign }, { record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    gap: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a promotion did better or worse than hoped" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Campaign }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromotionPerformance, type: "computed", place: "inside", by: PromotionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
