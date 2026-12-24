import { E3_4_1, E3_4_1_2, E3_4_1_3, E3_4_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ForecastQualificationRuleControl, MarketingAndSalesAgent, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10136, name: "Generate sales forecast"
// APQC PCF 8.0, element 10136, definition: "Calculating the future demand for the organization's products/services. Use the trends and patterns identified in the sales data to estimate future demand. Use forecast to prepare for future customer demand and to recalibrate the strategic course of functions and business units."
// Ours, printed from the slots below, name: "Work out the forecast of orders from open opportunities and usual trade"
// Ours, printed from the slots below, definition: "Work out the forecast of orders from open opportunities and usual trade, so that the business prepares for the orders from open opportunities and usual trade it is likely to see, and learns how far off it was. What is expected is stated by sales forecast, which activity 3.4.1.3 computes. The period it is for is stated by sales forecast, which activity 3.4.1.3 computes. It is worked out from the opportunity record and the sales order record. What it takes for granted is stated by sales forecast, which activity 3.4.1.2 computes and sales forecast, which activity 3.4.1.4 computes. The certainty is stated by the opportunity record. How far off it turned out is seen from the sales order record. It starts when a period starts or the pipeline changes past a line. It reads the opportunity, sales order and goal records. It is held to the rule that a forecast counts only opportunities whose buyer, criteria and pain are known. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_3: Element = {
  id: "3.4.1.3", level: 4, parent: E3_4_1,
  pcf_id: 10136,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Opportunity, words: "orders from open opportunities and usual trade" }, {
    figure: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: SalesOrder }], TEMPLATE_DRAFT),
    assumes: proposed([{ computed: SalesForecastComputation, from: E3_4_1_2 }, { computed: SalesForecastComputation, from: E3_4_1_4 }], TEMPLATE_DRAFT),
    sure: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    error: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ForecastQualificationRuleControl, source: E3_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
