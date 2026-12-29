import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ProductionNetworkModel, ProductionNetworkModelComputation, ProductionPerformanceComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_4, E4_1_4_1, E4_3_2_6 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 20023, name: "Model production network to enable simulation and optimization"
// APQC PCF 8.0, element 20023, definition: "Create representative logical system that provides the framework to attain strategic objectives based on resources, product volumes, and processes. Provides the general sequential flow and capacity requirement relationships among raw materials, parts, resources, finished products, and product families."
// Ours, printed from the slots below, name: "Model the system for making products across sites and suppliers"
// Ours, printed from the slots below, definition: "Model the system for making products across sites and suppliers, so that those who rely on making products across sites and suppliers can count on it to work, and know what happens when it does not. What it does for its users is stated by the production strategy record. What it is made of is stated by the production strategy record and the bill of materials record. What it is connected to is stated by production network model, which activity 4.1.4.1 computes. Who uses it is stated by the production order record. How well it is working is seen from production performance, which activity 4.3.2.6 computes. What happens when it fails is stated by nothing, because no record says what follows when one site or supplier fails. Who answers for it is stated by nothing, because no record names who answers for the whole network. It starts when a demand forecast is accepted, the constrained materials plan is accepted or a week of the short horizon closes. It reads the production strategy and bill of materials records. It is held to the function switch and production strategy records. The supply chain agent performs it. It computes production network model."
export const e4_1_4_1: Element = {
  id: "4.1.4.1", level: 4, parent: E4_1_4,
  pcf_id: 20023,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("model", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: ProductionStrategy, words: "making products across sites and suppliers" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    parts: proposed([{ record: ProductionStrategy }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    connects: proposed({ computed: ProductionNetworkModelComputation, from: E4_1_4_1 }, TEMPLATE_DRAFT),
    users: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    state: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    failure: proposed({ none: "no record says what follows when one site or supplier fails" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the whole network" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionNetworkModel, type: "computed", place: "inside", by: ProductionNetworkModelComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enable simulation", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
