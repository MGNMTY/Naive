import { E10_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent } from "../../../../shared/owed.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { MaintenanceProcedure } from "../../../../../records/types/maintenance-procedure.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19244, name: "Create work plans"
// APQC PCF 8.0, element 19244, definition: "Creating procedures on how to maintain assets."
// Ours, printed from the slots below, name: "Write the process for each maintenance task"
// Ours, printed from the slots below, definition: "Write the process for each maintenance task, so that each maintenance task comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the maintenance plan record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from the work order record. Who answers for it is stated by the maintenance plan record. It starts when an asset is registered, a period starts or the maintenance forecast changes. It reads the maintenance plan record. It is held to the decision rights record. The assets agent performs it. It writes the maintenance plan and maintenance procedure records."
export const e10_3_1_7: Element = {
  id: "10.3.1.7", level: 4, parent: E10_3_1,
  pcf_id: 19244,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: MaintenancePlan, words: "each maintenance task" }, {
    start: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MaintenancePlan, type: "stored", place: "inside" },
    { record: MaintenanceProcedure, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MaintenancePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
