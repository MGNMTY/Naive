import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FloorWorker, MaintenanceRequest } from "../../../../shared/owed.ts";
import { E4_3_2, E4_3_2_3 } from "../../../handles.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { PlantEvent } from "../../../../../records/types/plant-event.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10319, name: "Report maintenance issues"
// APQC PCF 8.0, element 10319, definition: "Recording and reporting any deviations or issues in the maintenance schedule, in the performance to the production management team, and for unplanned maintenance."
// Ours, printed from the slots below, name: "Report each issue with a machine that shows a fault during a run"
// Ours, printed from the slots below, definition: "Report each issue with a machine that shows a fault during a run, so that what has gone wrong with a machine that shows a fault during a run is put right, and does not come back. What went wrong is stated by a maintenance request that activity 4.3.2.3 raises. Whom it harms, and how badly, is stated by the production order record. Why it happened is stated by the work order record. What puts it right is stated by the work order record. Who answers for it is stated by the fixed asset record. That it is over is shown by the work order record. It starts when the production order record is written. It reads the fixed asset and production order records. It is held to the function switch record. The floor worker performs it. It writes the plant event record. It raises a maintenance request."
export const e4_3_2_3: Element = {
  id: "4.3.2.3", level: 4, parent: E4_3_2,
  pcf_id: 10319,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: FixedAsset, words: "a machine that shows a fault during a run" }, {
    what: proposed({ request: MaintenanceRequest, raised_by: E4_3_2_3 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    fix: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: PlantEvent, type: "stored", place: "inside" }, { record: MaintenanceRequest, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: ProductionOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
