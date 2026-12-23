import { E10_3_1, E10_3_2_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenancePerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19240, name: "Develop maintenance strategies"
// APQC PCF 8.0, element 19240, definition: "Creating goals and agendas to better realize the success of the maintenance policies that have been put into place."
// Ours, printed from the slots below, name: "Choose the strategy for keeping each kind of asset fit"
// Ours, printed from the slots below, definition: "Choose the strategy for keeping each kind of asset fit, so that the separate choices about keeping each kind of asset fit pull the same way. The goal it serves is stated by the maintenance plan record. What stands in the way is stated by the work order record. The approach chosen is stated by the maintenance plan record. What it chooses not to do is stated by the maintenance plan record. Why it should work is stated by the maintenance plan record and the work order record. Whether it works is seen from maintenance performance, which activity 10.3.2.7 computes. It is settled, and changed, only by the decision rights record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the fixed asset and work order records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record."
export const e10_3_1_1: Element = {
  id: "10.3.1.1", level: 4, parent: E10_3_1,
  pcf_id: 19240,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: MaintenancePlan, words: "keeping each kind of asset fit" }, {
    end: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    approach: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: MaintenancePlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    progress: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
