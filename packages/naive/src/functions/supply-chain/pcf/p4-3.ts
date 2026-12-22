// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E4, E4_3_2_6, E4_3_3_5 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const NonconformanceTrendComputation = owed("nonconformance-trend", "computation", "a computation with no module yet");
const ProductionPerformanceComputation = owed("production-performance", "computation", "a computation with no module yet");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10217, name: "Produce/Assemble/Test product"
// APQC PCF 8.0, element 10217, definition: "Processing and delivering the finished goods manufactured by the organization. Schedule the production of products. Execute the product production activities. Perform tests to oversee and ensure quality of production. Maintain records of the production process. Track lots. Suggested KPI"
// Ours, printed from the slots below, name: "Run the process for making, testing and tracing the product"
// Ours, printed from the slots below, definition: "Run the process for making, testing and tracing the product, so that making, testing and tracing the product comes out the same way each time, whoever does the work. What starts it is stated by the production order record. What it takes in is stated by the bill of materials record, the inventory item record and the fixed asset record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record and the production strategy record. What comes out is stated by the lot record and the inspection record. Whether it goes right is seen from production performance, which activity 4.3.2.6 computes and nonconformance trend, which activity 4.3.3.5 computes. Who answers for it is stated by the process record. It starts when planned production orders enter the short horizon, equipment availability changes, a production order is released, a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection, a calibration falls due, production first switches on, incoming lot tracing first switches on, a lot is created or a recall asks where units went. It reads the production strategy, stock position, bill of materials, inventory item, quality standard, fixed asset, support case, purchase order, shipment, recall and obligation records. It is held to the function switch and obligation records and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the production order, inspection and lot records. It records the lot numbering decision. It raises a maintenance request and a corrective action request. It computes plant model, production performance, nonconformance trend and lot trace."
export const e4_3: Element = {
  id: "4.3", level: 2, parent: E4,
  pcf_id: 10217,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ProductionOrder, words: "making, testing and tracing the product" }, {
    start: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: InventoryItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: QualityStandard }, { record: ProductionStrategy }], TEMPLATE_DRAFT),
    result: proposed([{ record: Lot }, { record: Inspection }], TEMPLATE_DRAFT),
    watched: proposed([{ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, { computed: NonconformanceTrendComputation, from: E4_3_3_5 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to oversee and ensure quality of production", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
