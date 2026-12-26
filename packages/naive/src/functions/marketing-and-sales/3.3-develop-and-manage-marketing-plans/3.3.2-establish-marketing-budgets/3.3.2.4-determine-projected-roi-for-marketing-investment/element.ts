import { E3_3_2, E3_3_2_2, E3_3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MarketingCosts, MarketingCostsComputation, MarketingRoi, MarketingRoiComputation, MoneySummaryComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 17683, name: "Determine projected ROI for marketing investment"
// APQC PCF 8.0, element 17683, definition: "Estimating how much profit the company would generate for its expenses on marketing . Forecasted return on investment, used as a metric to gauge the efficiency of marketing, is beneficial in revising marketing budgets and adjusting costs to improve the overall yield."
// Ours, printed from the slots below, name: "Make the forecast of return on marketing spending"
// Ours, printed from the slots below, definition: "Make the forecast of return on marketing spending, so that the business prepares for the return on marketing spending it is likely to see, and learns how far off it was. What is expected is stated by marketing roi, which activity 3.3.2.4 computes. The period it is for is stated by the marketing plan record. It is worked out from marketing costs, which activity 3.3.2.2 computes, the marketing plan record and money summary, which activity 9.7.2.1 computes. What it takes for granted is stated by nothing, because no record says what the expected return takes for granted. The certainty is stated by nothing, because no record says how sure the expected return is. How far off it turned out is seen from nothing, because no record compares the return expected with the return that came. It starts when the marketing plan record is written or the marketing costs record is written. It reads the marketing plan, marketing costs and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the decision record record. It computes marketing roi."
export const e3_3_2_4: Element = {
  id: "3.3.2.4", level: 4, parent: E3_3_2,
  pcf_id: 17683,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: E3_3_2_4, words: "return on marketing spending" }, {
    figure: proposed({ computed: MarketingRoiComputation, from: E3_3_2_4 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: MarketingCostsComputation, from: E3_3_2_2 }, { record: MarketingPlan }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what the expected return takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the expected return is" }, TEMPLATE_DRAFT),
    error: proposed({ none: "no record compares the return expected with the return that came" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingRoi, type: "computed", place: "inside", by: MarketingRoiComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: MarketingCosts, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
