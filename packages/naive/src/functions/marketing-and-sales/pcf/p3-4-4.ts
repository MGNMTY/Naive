// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_4, E3_4_4, E3_5, E3_5_1_6, E3_5_6, E3_5_7, E3_5_8 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { GoalTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PipelineComputation = owed("pipeline", "computation", "a computation with no module yet");
const SalesMeasuresDecision = owed("sales-measures", "decision", "a decision kind with no module yet", "sales measures");
const SalesForecast = owed("sales-forecast", "record-type", "a derived record type with no module yet");
const SalesGoalsRequest = owed("sales-goals", "request", "a request kind with no module yet", "sales goals");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const SalesForecastComputed = owed("sales-forecast-computed", "trigger", "an event with no module yet", "the sales forecast is computed");

// APQC PCF 8.0, element 10132, name: "Establish sales goals and measures"
// APQC PCF 8.0, element 10132, definition: "Establishing specific quantitative and qualitative measures of realizing sales targets. Create sales targets by analyzing historical sales data and comparing the forecasts to results, in light of customer and market intelligence. Examine the performance of sales personnel in light of market opportunities. Based on this review, establish sales targets along with metrics to quantify these goals, corresponding with the overall business strategy."
// Ours, printed from the slots below, name: "Set each goal for sales as a whole"
// Ours, printed from the slots below, definition: "Set each goal for sales as a whole, so that everyone working on sales as a whole can tell what is meant to become true, and whether it has. What is true once it is met is stated by a sales goals request that process 3.4.4 raises. The figure that shows it is stated by the sales measures decision. The date it is meant for is stated by a sales goals request that process 3.4.4 raises. Who answers for it is stated by the goal record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. Its other object is each metric of sales as a whole, so that how sales as a whole is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the sales measures decision. What is measured is stated by the sales order record and the opportunity record. It is worked out by the sales measures decision. The latest reading is pipeline, which activity 3.5.1.6 computes and the sales order record. Later readings are compared with a sales goals request that process 3.4.4 raises. The target, and the bands around it, are stated by a sales goals request that process 3.4.4 raises. Who answers for it is stated by the sales measures decision. It starts when a goal changes or the sales forecast is computed. It reads the goal, product, opportunity and sales forecast records. It is held to the decision rights record. The marketing and sales agent performs it. It records the sales measures decision. It raises a sales goals request."
export const e3_4_4: Element = {
  id: "3.4.4", level: 3, parent: E3_4,
  pcf_id: 10132,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: E3_5, words: "sales as a whole" }, {
    true_when: proposed({ request: SalesGoalsRequest, raised_by: E3_4_4 }, TEMPLATE_DRAFT),
    measure: proposed({ decision: SalesMeasuresDecision }, TEMPLATE_DRAFT),
    due: proposed({ request: SalesGoalsRequest, raised_by: E3_4_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(MetricTemplate, { of: E3_5, words: "sales as a whole" }, {
      question: proposed({ decision: SalesMeasuresDecision }, TEMPLATE_DRAFT),
      measured: proposed([{ record: SalesOrder }, { record: Opportunity }], TEMPLATE_DRAFT),
      calculation: proposed({ decision: SalesMeasuresDecision }, TEMPLATE_DRAFT),
      latest: proposed([{ computed: PipelineComputation, from: E3_5_1_6 }, { record: SalesOrder }], TEMPLATE_DRAFT),
      baseline: proposed({ request: SalesGoalsRequest, raised_by: E3_4_4 }, TEMPLATE_DRAFT),
      target: proposed({ request: SalesGoalsRequest, raised_by: E3_4_4 }, TEMPLATE_DRAFT),
      owner: proposed({ decision: SalesMeasuresDecision }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to quantify these goals", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: proposed([{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
