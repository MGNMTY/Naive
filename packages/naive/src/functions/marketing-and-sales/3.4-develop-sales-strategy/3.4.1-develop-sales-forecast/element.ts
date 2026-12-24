import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E9_1_1, E9_1_2 } from "../../../finance/handles.ts";
import { E3, E3_3_2, E3_3_3, E3_3_8, E3_4, E3_4_1_2, E3_4_1_3, E3_4_1_4, E3_4_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2_1, E5_2_2 } from "../../../service-delivery/handles.ts";
import { ForecastQualificationRuleControl, MarketingAndSalesAgent, PeriodStarted, SalesForecast, SalesForecastComputation } from "../../../shared/owed.ts";
import { E1_2_7 } from "../../../strategy/handles.ts";
import { E4_1_3 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";

const PipelineChangedPastLine = owed("pipeline-changed-past-line", "trigger", "an event with no module yet", "the pipeline changes past a line");

// APQC PCF 8.0, element 10129, name: "Develop sales forecast"
// APQC PCF 8.0, element 10129, definition: "Developing a sales forecast for the organization's portfolio of offerings, bearing in mind the effect of promotional events, and fine-tuning these in the context of the new forecast. Estimate the future demand for the organization's products/services by analyzing historical information and any promotional activity."
// Ours, printed from the slots below, name: "Develop the forecast of sales in the coming period"
// Ours, printed from the slots below, definition: "Develop the forecast of sales in the coming period, so that the business prepares for the sales in the coming period it is likely to see, and learns how far off it was. What is expected is stated by sales forecast, which activity 3.4.1.3 computes. The period it is for is stated by sales forecast, which activity 3.4.1.3 computes. It is worked out from the sales order record, the opportunity record and the campaign record. What it takes for granted is stated by sales forecast, which activity 3.4.1.2 computes and sales forecast, which activity 3.4.1.4 computes. The certainty is stated by the opportunity record. How far off it turned out is seen from the sales order record. It starts when a period starts or the pipeline changes past a line. It reads the opportunity, sales order, campaign, segment and goal records. It is held to the rule that a forecast counts only opportunities whose buyer, criteria and pain are known. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1: Element = {
  id: "3.4.1", level: 3, parent: E3_4,
  pcf_id: 10129,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: SalesOrder, words: "sales in the coming period" }, {
    figure: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: SalesOrder }, { record: Opportunity }, { record: Campaign }], TEMPLATE_DRAFT),
    assumes: proposed([{ computed: SalesForecastComputation, from: E3_4_1_2 }, { computed: SalesForecastComputation, from: E3_4_1_4 }], TEMPLATE_DRAFT),
    sure: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    error: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ForecastQualificationRuleControl, source: E3 }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodStarted },
    { kind: "event", ref: PipelineChangedPastLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_3_3,"kind":"input"},{"to":E3_4_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E4_1_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E3_3_2,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E5_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
