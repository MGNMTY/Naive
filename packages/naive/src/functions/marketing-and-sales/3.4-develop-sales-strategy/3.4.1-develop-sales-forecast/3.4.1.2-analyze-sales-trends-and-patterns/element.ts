import { E3_4_1, E3_4_1_2, E3_4_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10135, name: "Analyze sales trends and patterns"
// APQC PCF 8.0, element 10135, definition: "Analyzing sales order data to identify patterns in order to capitalize on emerging trends in the industry or the economy. Closely examine the directory of sales orders. Discern any patterns from this index, which is representative of the demand for the organization's offerings. Identify trends among the various segments of the organization's customer base to create forecasts. Glean patterns from this analysis, including the triangulation of segments that are showing the most growth in demand or those that represent the highest decline revenue, industry-wide trends such as decline/boost in overall demand, and any unusual trends that lie outside of the organization's expectations."
// Ours, printed from the slots below, name: "Analyze the performance of sales in each group of customers"
// Ours, printed from the slots below, definition: "Analyze the performance of sales in each group of customers, so that where sales in each group of customers falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by the sales order record and the segment record. How far apart the two are is sales forecast, which activity 3.4.1.2 computes. Why they differ is stated by nothing, because no record says why sales in a group rise or fall. What is done about it is stated by sales forecast, which activity 3.4.1.3 computes. It starts when a period starts or the pipeline changes past a line. It reads the sales order and segment records. It is held to the rule that a forecast counts only opportunities whose buyer, criteria and pain are known. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_2: Element = {
  id: "3.4.1.2", level: 4, parent: E3_4_1,
  pcf_id: 10135,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Segment, words: "sales in each group of customers" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: Segment }], TEMPLATE_DRAFT),
    gap: proposed({ computed: SalesForecastComputation, from: E3_4_1_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why sales in a group rise or fall" }, TEMPLATE_DRAFT),
    answer: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("capitalize on emerging trends in the industry", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
