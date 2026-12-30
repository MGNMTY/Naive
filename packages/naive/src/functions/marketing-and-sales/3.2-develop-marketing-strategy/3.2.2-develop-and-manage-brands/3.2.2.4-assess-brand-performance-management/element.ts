import { E3_2_2, E3_2_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BrandPerformance, BrandPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";

// APQC PCF 8.0, element 11448, name: "Assess brand performance management"
// APQC PCF 8.0, element 11448, definition: "Evaluating brand performance against defined objectives and expectations to inform brand positioning adjustments, investment decisions, and ongoing brand management actions."
// Ours, printed from the slots below, name: "Evaluate the performance of the brand"
// Ours, printed from the slots below, definition: "Evaluate the performance of the brand, so that where the brand falls short is seen while there is still time to act. What was expected is stated by the marketing design system record. What happened is stated by the interaction record. How far apart the two are is brand performance, which activity 3.2.2.4 computes. Why they differ is stated by nothing, because no record says why the brand is seen as it is. What is done about it is stated by the marketing design system record. It starts when the marketing design system record is written or the interaction record is written. It reads the marketing design system and interaction records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the decision record record. It computes brand performance."
export const e3_2_2_4: Element = {
  id: "3.2.2.4", level: 4, parent: E3_2_2,
  pcf_id: 11448,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: MarketingBrand, words: "the brand" }, {
    expected: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    happened: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    gap: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the brand is seen as it is" }, TEMPLATE_DRAFT),
    answer: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: BrandPerformance, type: "computed", place: "inside", by: BrandPerformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingDesignSystem, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform brand positioning adjustments , investment decisions , and ongoing brand management actions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
