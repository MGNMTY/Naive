import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { FloorWorker, MaintenanceRequest, ProductionPerformance, ProductionPerformanceComputation } from "../../../../../shared/owed.ts";
import { E4_3_2_3, E4_3_2_5, E4_3_2_5_4 } from "../../../../handles.ts";
import { FixedAsset } from "../../../../../../records/types/fixed-asset.record.ts";
import { ProductionOrder } from "../../../../../../records/types/production-order.record.ts";
import { WorkOrder } from "../../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19570, name: "Manage plant alarms and alerts"
// APQC PCF 8.0, element 19570, definition: "Applying human factors and instrumentation engineering and systems thinking to manage the design of an alarm or alert system to increase its usability. Typical challenges include having too many alarms in a plant, poorly designed alarms/alerts, improperly set alarm/alert points, unclear alarm/alert messages, etc. Poor alarm management is one of the leading causes of unplanned downtime."
// Ours, printed from the slots below, name: "Answer each issue with a machine that raises an alarm"
// Ours, printed from the slots below, definition: "Answer each issue with a machine that raises an alarm, so that what has gone wrong with a machine that raises an alarm is put right, and does not come back. What went wrong is stated by production performance, which task 4.3.2.5.4 computes. Whom it harms, and how badly, is stated by the production order record. Why it happened is stated by the work order record. What puts it right is stated by a maintenance request that activity 4.3.2.3 raises. Who answers for it is stated by the fixed asset record. That it is over is shown by the work order record. It starts when the production order record is written. It reads the production order and fixed asset records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_4: Element = {
  id: "4.3.2.5.4", level: 5, parent: E4_3_2_5,
  pcf_id: 19570,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: FixedAsset, words: "a machine that raises an alarm" }, {
    what: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_4 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    fix: proposed({ request: MaintenanceRequest, raised_by: E4_3_2_3 }, TEMPLATE_DRAFT),
    owner: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the design of an alarm or alert system to increase its usability", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
