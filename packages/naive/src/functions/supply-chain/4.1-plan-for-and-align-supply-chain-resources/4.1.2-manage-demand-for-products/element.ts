import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E9_1_2 } from "../../../finance/handles.ts";
import { E3_2_3, E3_3_1, E3_3_3, E3_3_8, E3_4_3 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1, E2_3_3 } from "../../../products/handles.ts";
import { AvailableToPromise, AvailableToPromiseComputation, ConsensusForecastAndMethodDecision, DemandForecastRequest, ForecastAccuracy, ForecastAccuracyComputation, FunctionSwitchControl, PeriodEnded, SalesOrderOutsideForecastBand, StockPosition, SupplyChainAgent, SupplyChainPlanningSwitchedOn } from "../../../shared/owed.ts";
import { E1_2_7, E1_3_1 } from "../../../strategy/handles.ts";
import { E4_1, E4_1_1, E4_1_2_7, E4_1_3, E4_1_4, E4_2_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10222, name: "Manage demand for products"
// APQC PCF 8.0, element 10222, definition: "Forecasting demand for products using secondary research and customer feedback. Refine these forecasts. Inspect the approach used in creating forecasts, and determine its accuracy."
// Ours, printed from the slots below, name: "Manage the forecast of demand for each product"
// Ours, printed from the slots below, definition: "Manage the forecast of demand for each product, so that the business prepares for the demand for each product it is likely to see, and learns how far off it was. What is expected is stated by the forecast record. The period it is for is stated by the forecast record. It is worked out from the sales order record, the opportunity record and the relationship record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast does not say how sure its figures are. How far off it turned out is seen from forecast accuracy, which activity 4.1.2.7 computes. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the product, opportunity, sales order, forecast, stock position, production order and relationship records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the forecast record. It records the consensus forecast and method decision. It raises a demand forecast request. It computes available to promise and forecast accuracy."
export const e4_1_2: Element = {
  id: "4.1.2", level: 3, parent: E4_1,
  pcf_id: 10222,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.38), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: Product, words: "demand for each product" }, {
    figure: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ record: SalesOrder }, { record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast does not say how sure its figures are" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Forecast, type: "stored", place: "inside" },
    { record: DemandForecastRequest, type: "stored", place: "inside" },
    { record: ConsensusForecastAndMethodDecision, type: "stored", place: "inside" },
    { record: AvailableToPromise, type: "computed", place: "inside", by: AvailableToPromiseComputation },
    { record: ForecastAccuracy, type: "computed", place: "inside", by: ForecastAccuracyComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: SalesOrderOutsideForecastBand },
    { kind: "event", ref: SupplyChainPlanningSwitchedOn },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_3_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_4_3,"kind":"input"},{"to":E4_1_3,"kind":"input"},{"to":E4_1_4,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E2_3_3,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
