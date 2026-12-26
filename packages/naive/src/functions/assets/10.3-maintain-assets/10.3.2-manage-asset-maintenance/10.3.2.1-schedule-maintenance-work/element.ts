import { E10_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MaintenanceJobDue } from "../../../../shared/owed.ts";
import { AssetBooking } from "../../../../../records/types/asset-booking.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19246, name: "Schedule maintenance work"
// APQC PCF 8.0, element 19246, definition: "Defining a timetable for which to execute the maintenance of the asset."
// Ours, printed from the slots below, name: "Set the schedule for each maintenance job that is due"
// Ours, printed from the slots below, definition: "Set the schedule for each maintenance job that is due, so that everyone and everything each maintenance job that is due needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the work order record. When each item starts and ends is stated by the work order record. Who and what each item needs is stated by the work order record. What must come before what is stated by the work order record and the maintenance plan record. What gives way when two collide is stated by the work order record. An item is moved only by the decision rights record. It starts when the maintenance schedule brings a job due. It reads the maintenance plan and fixed asset records. It is held to the decision rights record and the rule that only a person sets a target. The assets agent performs it. It writes the work order and asset booking records."
export const e10_3_2_1: Element = {
  id: "10.3.2.1", level: 4, parent: E10_3_2,
  pcf_id: 19246,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: WorkOrder, words: "each maintenance job that is due" }, {
    items: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    uses: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    order: proposed([{ record: WorkOrder }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    clash: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: AssetBooking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: MaintenanceJobDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
