import { E3_3_4, E3_3_4_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PromotionPerformance, PromotionPerformanceComputation } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 10171, name: "Refine promotional performance metrics"
// APQC PCF 8.0, element 10171, definition: "Fine-tuning promotional activities by employing the insights gleaned from the quantitative, as well as any qualitative, performance evaluations. Change certain attributes of the schemes, campaigns, and programs deployed in order to increase the impact generated, in terms of measures already agreed upon such as customer uptake, market penetration, sustenance of impact created, and revenue growth through offerings marketed."
// Ours, printed from the slots below, name: "Make each change to a promotion that is running"
// Ours, printed from the slots below, definition: "Make each change to a promotion that is running, so that a promotion that is running is altered on purpose, and what depended on the old way still works. What is altered is stated by the campaign record. Why it is made is stated by promotion performance, which activity 3.3.4.6 computes. Whom and what it touches is stated by the campaign record. What could go wrong is stated by nothing, because no record says what could go wrong when a running promotion changes. How it is undone is stated by nothing, because a campaign keeps no earlier version to go back to. It is approved only by the decision rights record. That it took hold is shown by promotion performance, which activity 3.3.4.6 computes. It starts when the promotion performance record is written. It reads the campaign and promotion performance records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_7: Element = {
  id: "3.3.4.7", level: 4, parent: E3_3_4,
  pcf_id: 10171,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Campaign, words: "a promotion that is running" }, {
    from_to: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    reason: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    touches: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a running promotion changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "a campaign keeps no earlier version to go back to" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: PromotionPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("increase the impact generated", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
