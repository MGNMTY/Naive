import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LandedCostComputation, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_1_5_11, E4_4_3_1 } from "../../../handles.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";

// APQC PCF 8.0, element 10254, name: "Calculate requirements at destination"
// APQC PCF 8.0, element 10254, definition: "Interact with the concerned authority at the destination to reach a specific figure that correctly represents requirements."
// Ours, printed from the slots below, name: "Calculate the resources for topping up each destination's stock"
// Ours, printed from the slots below, definition: "Calculate the resources for topping up each destination's stock, so that the work of topping up each destination's stock is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the procurement plan record. What is there is stated by stock position, which activity 4.4.3.1 computes. When it is needed is stated by the procurement plan record. Where it comes from is stated by the procurement plan record. What it costs is stated by landed cost, which activity 4.1.5.11 computes. What happens when there is not enough is stated by nothing, because no record says which destination goes short first. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the procurement plan and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_1_5_4: Element = {
  id: "4.1.5.4", level: 4, parent: E4_1_5,
  pcf_id: 10254,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ProcurementPlan, words: "topping up each destination's stock" }, {
    what: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    have: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    from: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: LandedCostComputation, from: E4_1_5_11 }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says which destination goes short first" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
