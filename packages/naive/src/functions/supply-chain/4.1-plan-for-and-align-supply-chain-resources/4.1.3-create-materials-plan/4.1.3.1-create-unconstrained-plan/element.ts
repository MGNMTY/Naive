import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LaborAndMaterialsPolicyControl, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_3 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 10242, name: "Create unconstrained plan"
// APQC PCF 8.0, element 10242, definition: "Developing a plan for raw materials and other inventory items in order to meet market demand. Ensure the availability of all inventory items such as raw materials and spares. Create a blueprint in line with Define labor and materials policies [10230]."
// Ours, printed from the slots below, name: "Create the plan for the materials that demand would need if supply had no limit"
// Ours, printed from the slots below, definition: "Create the plan for the materials that demand would need if supply had no limit, so that those who work on the materials that demand would need if supply had no limit reach one result by a date, and each knows their part. The result it is meant to reach is stated by the forecast record. The work that gets there is stated by the bill of materials record and the procurement plan record. Who does each part is stated by the procurement plan record. By when each part is done is stated by the procurement plan record. The money and hours it may use are stated by the bill of materials record. What it takes for granted is stated by the forecast record. Whether it is on course is seen from nothing, because it is replaced by the plan that fits real supply before anything is bought. It is approved by nothing, because a person approves only the plan that fits real supply. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the forecast and bill of materials records. It is held to the labor and materials policy record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_3_1: Element = {
  id: "4.1.3.1", level: 4, parent: E4_1_3,
  pcf_id: 10242,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Forecast, words: "the materials that demand would need if supply had no limit" }, {
    result: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    work: proposed([{ record: BillOfMaterials }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    who: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    progress: proposed({ none: "it is replaced by the plan that fits real supply before anything is bought" }, TEMPLATE_DRAFT),
    settled_by: proposed({ none: "a person approves only the plan that fits real supply" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LaborAndMaterialsPolicyControl, source: E4_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet market demand", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
