import { E3_3_4, E3_3_4_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PromotionPerformance, PromotionPerformanceComputation } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";

// APQC PCF 8.0, element 10172, name: "Incorporate learning into future/planned consumer promotions"
// APQC PCF 8.0, element 10172, definition: "Incorporating the understanding developed by studying promotional activities as well as refining them. Include the best practices and value-enhancing attributes identified in Refine promotional activities [10171] into similarly planned schemes, programs, and campaigns. Adjust promotional activities to further increase the effectiveness of the overall promotional efforts."
// Ours, printed from the slots below, name: "Pass on the knowledge about past promotions"
// Ours, printed from the slots below, definition: "Pass on the knowledge about past promotions, so that what was learned about past promotions is used by those who were not there. What was learned is stated by promotion performance, which activity 3.3.4.6 computes. That it is so is shown by the campaign record. When it applies is stated by the campaign record. Who knows it is stated by nothing, because no record names who knows what a past promotion taught. Others find it through the campaign record. When it stops being true is stated by nothing, because no record says when a lesson from an old promotion stops holding. It starts when the promotion performance record is written. It reads the campaign and promotion performance records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_8: Element = {
  id: "3.3.4.8", level: 4, parent: E3_3_4,
  pcf_id: 10172,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.68), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: E3_3_4_6, words: "past promotions" }, {
    learned: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    applies: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record names who knows what a past promotion taught" }, TEMPLATE_DRAFT),
    reached: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a lesson from an old promotion stops holding" }, TEMPLATE_DRAFT),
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
  purpose: proposed("to further increase the effectiveness of the overall promotional efforts", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
