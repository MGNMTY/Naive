import { E10_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, LicensedWorkOnlyByALicensedSupplierControl } from "../../../../shared/owed.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19254, name: "Perform routine asset maintenance"
// APQC PCF 8.0, element 19254, definition: "Carrying out required maintenance to continue upkeep of equipment or assets."
// Ours, printed from the slots below, name: "Carry out the process for the regular upkeep of an asset"
// Ours, printed from the slots below, definition: "Carry out the process for the regular upkeep of an asset, so that the regular upkeep of an asset comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the work order record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from the work order record. Who answers for it is stated by the maintenance plan record. It starts when a work order is scheduled or a fault is reported. It reads the work order and maintenance plan records. It is held to the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record."
export const e10_3_3_2: Element = {
  id: "10.3.3.2", level: 4, parent: E10_3_3,
  pcf_id: 19254,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: WorkOrder, words: "the regular upkeep of an asset" }, {
    start: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to continue upkeep of equipment or assets", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
