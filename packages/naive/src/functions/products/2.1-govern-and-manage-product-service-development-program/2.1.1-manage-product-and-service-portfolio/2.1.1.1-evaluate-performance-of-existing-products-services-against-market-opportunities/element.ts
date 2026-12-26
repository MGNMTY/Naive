import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_1, E2_1_1_1, E2_1_1_6 } from "../../../handles.ts";
import { ConceptSelectionDecision, OpenProjectRequest, ProductPerformance, ProductPerformanceComputation, ProductsAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { AnatomyAnswers } from "../../../../../records/types/anatomy-answers.record.ts";
import { AnatomyInput } from "../../../../../records/types/anatomy-input.record.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10063, name: "Evaluate performance of existing products/services against market opportunities"
// APQC PCF 8.0, element 10063, definition: "Assessing the capabilities and performance of existing products/services, in light of market opportunities. Examine performance of the existing line of products/services, including measures of profitability, penetration, and value delivered. Identify gaps between existing solutions' portfolio or their performance levels, on the one hand, and the current market demand, available technologies, and/or customer expectations, on the other. Consider opportunities in the present market environment and any relation with the performance. Consider input from professional services providers."
// Ours, printed from the slots below, name: "Judge the performance of the range on sale today"
// Ours, printed from the slots below, definition: "Judge the performance of the range on sale today, so that where the range on sale today falls short is seen while there is still time to act. What was expected is stated by the product record and the market analysis record. What happened is stated by product performance, which activity 2.1.1.1 computes. How far apart the two are is the anatomy answers record. Why they differ is stated by the competitor record and the bug record. What is done about it is stated by the concept selection decision and a request to open project that activity 2.1.1.6 raises. It starts when the intake of a new business is finished, a new capability is proposed, Strategy asks to refine a business unit or the portfolio review falls due. It reads the product, anatomy input, product capability, bug, market analysis, competitor, stakeholder profile, money summary and product market fit records. It is held to the goal, value proposition, decision rights and venture phase records. The products agent performs it. It writes the anatomy answers record. It computes product performance."
export const e2_1_1_1: Element = {
  id: "2.1.1.1", level: 4, parent: E2_1_1,
  pcf_id: 10063,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("judge", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Product, words: "the range on sale today" }, {
    expected: proposed([{ record: Product }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    happened: proposed({ computed: ProductPerformanceComputation, from: E2_1_1_1 }, TEMPLATE_DRAFT),
    gap: proposed({ record: AnatomyAnswers }, TEMPLATE_DRAFT),
    causes: proposed([{ record: Competitor }, { record: Bug }], TEMPLATE_DRAFT),
    answer: proposed([{ decision: ConceptSelectionDecision }, { request: OpenProjectRequest, raised_by: E2_1_1_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AnatomyAnswers, type: "stored", place: "inside" },
    { record: ProductPerformance, type: "computed", place: "inside", by: ProductPerformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: AnatomyInput, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
