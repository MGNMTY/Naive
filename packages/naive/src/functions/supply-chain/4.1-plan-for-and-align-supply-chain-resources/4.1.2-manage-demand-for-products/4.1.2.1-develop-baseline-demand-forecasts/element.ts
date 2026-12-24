import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DemandForecastRequest, ForecastAccuracyComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_2, E4_1_2_1, E4_1_2_7 } from "../../../handles.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10235, name: "Develop baseline demand forecasts"
// APQC PCF 8.0, element 10235, definition: "Identify the bedrock levels of market demand anticipated for the organization's products/services. Estimate future demand for product and services using historical data, analysis of the market environment and any externalities, etc. to create ex ante approximations. This includes operation planning."
// Ours, printed from the slots below, name: "Develop the forecast of demand based on past sales alone"
// Ours, printed from the slots below, definition: "Develop the forecast of demand based on past sales alone, so that the business prepares for the demand based on past sales alone it is likely to see, and learns how far off it was. What is expected is stated by a demand forecast request that activity 4.1.2.1 raises. The period it is for is stated by a demand forecast request that activity 4.1.2.1 raises. It is worked out from the sales order record. What it takes for granted is stated by nothing, because the request that carries this forecast does not say what it takes for granted. The certainty is stated by nothing, because the forecast does not say how sure its figures are. How far off it turned out is seen from forecast accuracy, which activity 4.1.2.7 computes. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the product and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a demand forecast request."
export const e4_1_2_1: Element = {
  id: "4.1.2.1", level: 4, parent: E4_1_2,
  pcf_id: 10235,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: SalesOrder, words: "demand based on past sales alone" }, {
    figure: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_1 }, TEMPLATE_DRAFT),
    basis: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    assumes: proposed({ none: "the request that carries this forecast does not say what it takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast does not say how sure its figures are" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DemandForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create ex ante approximations", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
