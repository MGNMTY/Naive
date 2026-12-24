import { E10_3_1, E10_3_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenanceForecast, MaintenanceForecastComputation, ReplaceInsteadOfRepairRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19242, name: "Identify work management tasks & priorities"
// APQC PCF 8.0, element 19242, definition: "Identifying the steps needed for asset maintenance. List out the those tasks that are involved in completing this process. Prioritize the tasks that are created."
// Ours, printed from the slots below, name: "Set the classification of urgent and less urgent maintenance tasks"
// Ours, printed from the slots below, definition: "Set the classification of urgent and less urgent maintenance tasks, so that two people put the same urgent and less urgent maintenance tasks in the same group. The groups are stated by the work order record. Which group is part of which is stated by the work order record. What puts a thing in a group is stated by the maintenance plan record and maintenance forecast, which activity 10.3.1.2 computes. Who relies on it is stated by the work order record. It is changed only by the decision rights record. It starts when the maintenance forecast record is written. It reads the maintenance plan, maintenance forecast, fixed asset, work order and budget records. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan record. It raises a request to replace instead of repair."
export const e10_3_1_5: Element = {
  id: "10.3.1.5", level: 4, parent: E10_3_1,
  pcf_id: 19242,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: WorkOrder, words: "urgent and less urgent maintenance tasks" }, {
    groups: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    order: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    test: proposed([{ record: MaintenancePlan }, { computed: MaintenanceForecastComputation, from: E10_3_1_2 }], TEMPLATE_DRAFT),
    used_by: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: ReplaceInsteadOfRepairRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenanceForecast, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
