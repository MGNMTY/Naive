import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_2 } from "../../../handles.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 16637, name: "Forecast demand for each category by market"
// APQC PCF 8.0, element 16637, definition: "Forecasting demand for sourcing categories across relevant markets or consumption channels to support planning, supplier strategy, and capacity alignment."
// Ours, printed from the slots below, name: "Make the forecast of need in each market for each group of similar purchases"
// Ours, printed from the slots below, definition: "Make the forecast of need in each market for each group of similar purchases, so that the business prepares for the need in each market for each group of similar purchases it is likely to see, and learns how far off it was. What is expected is stated by the procurement plan record. The period it is for is stated by the procurement plan record. It is worked out from the forecast record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the forecast does not say how sure its figures are. How far off it turned out is seen from nothing, because nothing yet compares this forecast with what was bought. It starts when a category's spend crosses the line set in the procurement plan or a category's review falls due. It reads the forecast record. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_2_2_2: Element = {
  id: "4.2.2.2", level: 4, parent: E4_2_2,
  pcf_id: 16637,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: ProcurementPlan, words: "need in each market for each group of similar purchases" }, {
    figure: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    horizon: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    basis: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast does not say how sure its figures are" }, TEMPLATE_DRAFT),
    error: proposed({ none: "nothing yet compares this forecast with what was bought" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Forecast, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
