import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { FloorWorker, MaintenanceRequest, ProductionPerformance, ProductionPerformanceComputation } from "../../../../../shared/owed.ts";
import { E4_3_2_3, E4_3_2_5, E4_3_2_5_1 } from "../../../../handles.ts";
import { FixedAsset } from "../../../../../../records/types/fixed-asset.record.ts";
import { ProductionOrder } from "../../../../../../records/types/production-order.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 19567, name: "Automate and control plant"
// APQC PCF 8.0, element 19567, definition: "Creating and applying technology to monitor and control the production and delivery of products and services. Automation involves a broad range of technologies."
// Ours, printed from the slots below, name: "Automate the controls on the running of the machines"
// Ours, printed from the slots below, definition: "Automate the controls on the running of the machines, so that a mistake or a fraud in the running of the machines is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the production order record. It is performed by the fixed asset record. When it runs is stated by the production order record. That it ran is shown by production performance, which task 4.3.2.5.1 computes. What follows when it fails is stated by a maintenance request that activity 4.3.2.3 raises. It starts when the production order record is written. It reads the production order and fixed asset records. It is held to the function switch record. The floor worker performs it. It computes production performance."
export const e4_3_2_5_1: Element = {
  id: "4.3.2.5.1", level: 5, parent: E4_3_2_5,
  pcf_id: 19567,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("automate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ControlTemplate, { of: FixedAsset, words: "the running of the machines" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    by: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    when: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_5_1 }, TEMPLATE_DRAFT),
    failed: proposed({ request: MaintenanceRequest, raised_by: E4_3_2_3 }, TEMPLATE_DRAFT),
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
  purpose: proposed("to monitor and control the production and delivery of products and services", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
