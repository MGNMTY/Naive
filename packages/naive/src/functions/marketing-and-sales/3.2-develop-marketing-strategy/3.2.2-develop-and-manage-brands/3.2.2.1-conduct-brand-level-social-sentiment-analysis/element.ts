import { E3_2_2, E3_2_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BrandPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";

// APQC PCF 8.0, element 19640, name: "Conduct brand level social sentiment analysis"
// APQC PCF 8.0, element 19640, definition: "Analyzing external social and digital feedback related to brands to assess public perception, sentiment trends, and emerging reputation risks or opportunities, and to inform brand positioning and management decisions."
// Ours, printed from the slots below, name: "Read the feedback on the brand in public posts"
// Ours, printed from the slots below, definition: "Read the feedback on the brand in public posts, so that what people think of the brand in public posts changes what the business does next. Who gave it is stated by the interaction record. What it is about is stated by the interaction record. What they said is stated by the interaction record. What it adds up to is stated by brand performance, which activity 3.2.2.4 computes. What was done with it is stated by the marketing design system record. It starts when the mission changes, the values change, a primary segment changes or a mention arrives. It reads the marketing brand record. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the interaction record."
export const e3_2_2_1: Element = {
  id: "3.2.2.1", level: 4, parent: E3_2_2,
  pcf_id: 19640,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("read", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: MarketingBrand, words: "the brand in public posts" }, {
    from: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    about: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    says: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    means: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    answer: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MarketingBrand, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess public perception , sentiment trends", DEFINITION_CUE, 0.94),
  arrows: derived(readersOfWhatItWrites),
};
