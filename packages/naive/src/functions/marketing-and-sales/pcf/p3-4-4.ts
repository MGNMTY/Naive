// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_4, E3_5_6, E3_5_7, E3_5_8 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SalesMeasuresDecision } from "../../metamodel/owed-decisions.ts";
import { SalesForecast } from "../../metamodel/owed-records.ts";
import { SalesGoalsRequest } from "../../metamodel/owed-requests.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { GoalChanged, SalesForecastComputed } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Product } from "../../../records/types/product.record.ts";

// APQC PCF 8.0, element 10132, name: "Establish sales goals and measures"
// APQC PCF 8.0, element 10132, definition: "Establishing specific quantitative and qualitative measures of realizing sales targets. Create sales targets by analyzing historical sales data and comparing the forecasts to results, in light of customer and market intelligence. Examine the performance of sales personnel in light of market opportunities. Based on this review, establish sales targets along with metrics to quantify these goals, corresponding with the overall business strategy."
export const e3_4_4: Element = {
  id: "3.4.4", level: 3, parent: E3_4,
  pcf_id: 10132,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SalesGoalsRequest, type: "stored", place: "inside" },
    { record: SalesMeasuresDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesForecast, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: SalesForecastComputed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to quantify these goals", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: proposed([{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
