import { E10_3_1, E10_3_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenanceForecast, MaintenanceForecastComputation } from "../../../../shared/owed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10967, name: "Analyze assets and predict maintenance requirements"
// APQC PCF 8.0, element 10967, definition: "Evaluating assets in order to project future requirements for maintenance. Evaluate the present working condition of assets. Determine the future maintenance requirements of assets."
// Ours, printed from the slots below, name: "Work out the forecast of maintenance work on each asset"
// Ours, printed from the slots below, definition: "Work out the forecast of maintenance work on each asset, so that the business prepares for the maintenance work on each asset it is likely to see, and learns how far off it was. What is expected is stated by maintenance forecast, which activity 10.3.1.2 computes. The period it is for is stated by the maintenance plan record. It is worked out from the fixed asset record, the work order record and the maintenance plan record. What it takes for granted is stated by nothing, because no record says what the forecast takes for granted. The certainty is stated by nothing, because no record says how sure the forecast is. How far off it turned out is seen from the work order record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the fixed asset, work order and maintenance plan records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record. It computes maintenance forecast."
export const e10_3_1_2: Element = {
  id: "10.3.1.2", level: 4, parent: E10_3_1,
  pcf_id: 10967,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: MaintenancePlan, words: "maintenance work on each asset" }, {
    figure: proposed({ computed: MaintenanceForecastComputation, from: E10_3_1_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    basis: proposed([{ record: FixedAsset }, { record: WorkOrder }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what the forecast takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the forecast is" }, TEMPLATE_DRAFT),
    error: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MaintenanceForecast, type: "computed", place: "inside", by: MaintenanceForecastComputation },
    { record: MaintenancePlan, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
