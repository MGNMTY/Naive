import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { PlantModel, PlantModelComputation, ProductionPerformanceComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_1, E4_3_1_1, E4_3_2_6 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 10306, name: "Generate line level plan"
// APQC PCF 8.0, element 10306, definition: "Initiating the line-level plan for production. Break down the production schedule into specific lines, specifying the various objectives the production schedule."
// Ours, printed from the slots below, name: "Draw up the plan for one production line"
// Ours, printed from the slots below, definition: "Draw up the plan for one production line, so that those who work on one production line reach one result by a date, and each knows their part. The result it is meant to reach is stated by the production strategy record. The work that gets there is stated by the production order record. Who does each part is stated by the production order record. By when each part is done is stated by the production order record. The money and hours it may use are stated by the bill of materials record. What it takes for granted is stated by plant model, which activity 4.3.1.1 computes. Whether it is on course is seen from production performance, which activity 4.3.2.6 computes. It is approved only by the permission record. It starts when the plant model record is written. It reads the production order, production strategy and plant model records. It is held to the function switch record. The supply chain agent performs it. It writes the production order record."
export const e4_3_1_2: Element = {
  id: "4.3.1.2", level: 4, parent: E4_3_1,
  pcf_id: 10306,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ProductionOrder, words: "one production line" }, {
    result: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    work: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    who: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: PlantModelComputation, from: E4_3_1_1 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: PlantModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
