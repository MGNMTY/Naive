import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { PlantModel, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_1 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";

// APQC PCF 8.0, element 10307, name: "Generate detailed schedule"
// APQC PCF 8.0, element 10307, definition: "Broadening the line-level plan. Specify all the individual production processes, along with the timing and the duration to come up with a working schedule that tracks the whole process and any deviations that might occur."
// Ours, printed from the slots below, name: "Work out the schedule for each step of making a batch"
// Ours, printed from the slots below, definition: "Work out the schedule for each step of making a batch, so that everyone and everything each step of making a batch needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the process record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and the fixed asset record. What must come before what is stated by the process record. What gives way when two collide is stated by nothing, because no record says which step gives way when two need the same machine. An item is moved only by the permission record. It starts when the plant model record is written. It reads the production order, bill of materials, fixed asset and plant model records. It is held to the function switch record. The supply chain agent performs it. It writes the production order record."
export const e4_3_1_3: Element = {
  id: "4.3.1.3", level: 4, parent: E4_3_1,
  pcf_id: 10307,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "each step of making a batch" }, {
    items: proposed({ record: Process }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    order: proposed({ record: Process }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which step gives way when two need the same machine" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: PlantModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
