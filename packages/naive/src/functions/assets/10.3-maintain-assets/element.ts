import { E10, E10_3_1_2, E10_3_1_5 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { AssetTemplate } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { MaintenanceForecastComputation, ReplaceInsteadOfRepairRequest } from "../../shared/owed.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19238, name: "Maintain assets"
// APQC PCF 8.0, element 19238, definition: "Preserving assets through the planning, managing, and performance of preventative, routine, and critical maintenance work."
// Ours, printed from the slots below, name: "Maintain the assets for everyday work"
// Ours, printed from the slots below, definition: "Maintain the assets for everyday work, so that the business gets the use of what it owns for everyday work, for longer than it cost to have. What it is, and where, is stated by the fixed asset record. What it is used for is stated by the maintenance plan record. What it cost, and what it is worth now, is stated by the fixed asset record. Its fitness is stated by the work order record and maintenance forecast, which activity 10.3.1.2 computes. It is kept fit by the maintenance plan record and the work order record. Who answers for it is stated by the fixed asset record. When and how it is let go is stated by the fixed asset record and a request to replace instead of repair that activity 10.3.1.5 raises. It starts when an asset is registered, a period starts, the maintenance forecast changes, the maintenance schedule brings a job due, a work order finishes, a work order is scheduled or a fault is reported. It reads the lease, budget, supplier, supplier contract, people, risk, contract, metric and metric reading records. It is held to the decision rights record, the rule that only a person sets a target and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the maintenance procedure, fixed asset, maintenance plan, asset booking, job readiness, safe work permit, request, work order and asset condition records. It records the repair spend decision. It raises a request to replace instead of repair and a report hazard request. It computes maintenance forecast and maintenance performance."
export const e10_3: Element = {
  id: "10.3", level: 2, parent: E10,
  pcf_id: 19238,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AssetTemplate, { of: FixedAsset, words: "everyday work" }, {
    what: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    use: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    worth: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    condition: proposed([{ record: WorkOrder }, { computed: MaintenanceForecastComputation, from: E10_3_1_2 }], TEMPLATE_DRAFT),
    upkeep: proposed([{ record: MaintenancePlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    keeper: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    end: proposed([{ record: FixedAsset }, { request: ReplaceInsteadOfRepairRequest, raised_by: E10_3_1_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
