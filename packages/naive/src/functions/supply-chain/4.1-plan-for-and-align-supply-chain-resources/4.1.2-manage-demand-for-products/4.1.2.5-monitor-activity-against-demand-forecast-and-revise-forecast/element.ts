import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DemandForecastRequest, ForecastAccuracyComputation, SalesOrderOutsideForecastBand, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_2, E4_1_2_5, E4_1_2_7 } from "../../../handles.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10239, name: "Monitor activity against demand forecast and revise forecast"
// APQC PCF 8.0, element 10239, definition: "Picking out any activity that deviates from the forecast, and adjusting it. Closely track and study the levels of demand as they emerge. Refine the consensus forecast as needed."
// Ours, printed from the slots below, name: "Monitor the performance of customer orders against the demand forecast"
// Ours, printed from the slots below, definition: "Monitor the performance of customer orders against the demand forecast, so that where customer orders against the demand forecast falls short is seen while there is still time to act. What was expected is stated by the forecast record. What happened is stated by the sales order record. How far apart the two are is forecast accuracy, which activity 4.1.2.7 computes. Why they differ is stated by nothing, because no record says why orders differ from the forecast. What is done about it is stated by a demand forecast request that activity 4.1.2.5 raises. It starts when a sales order lands outside the forecast band. It reads the forecast and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a demand forecast request."
export const e4_1_2_5: Element = {
  id: "4.1.2.5", level: 4, parent: E4_1_2,
  pcf_id: 10239,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: SalesOrder, words: "customer orders against the demand forecast" }, {
    expected: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    happened: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why orders differ from the forecast" }, TEMPLATE_DRAFT),
    answer: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DemandForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: SalesOrderOutsideForecastBand }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
