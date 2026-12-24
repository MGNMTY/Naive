import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContingencyPlanRequest, SupplyChainAgent, SupplyMatch, SupplyMatchComputation } from "../../../../shared/owed.ts";
import { E4_2_1, E4_2_1_3, E4_2_1_4 } from "../../../handles.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../../../records/types/exercise.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10283, name: "Establish materials management contingency plans"
// APQC PCF 8.0, element 10283, definition: "Developing a strategy to deal with issues projected to arise during implementation of the inventory plan. Identify how to react to issues that arise and require changes to the inventory plan, such as a vendor failing to deliver materials on time. Collaborate with production and suppliers to prepare solutions to projected problems."
// Ours, printed from the slots below, name: "Set up the continuity of the supply of materials"
// Ours, printed from the slots below, definition: "Set up the continuity of the supply of materials, so that the supply of materials keeps going, or comes back in time, when something breaks. What must not stop is stated by the procurement plan record. What could stop it is stated by the supplier record and supply match, which activity 4.2.1.4 computes. How long it may stop is stated by the continuity plan record. How it is brought back is stated by a contingency plan request that activity 4.2.1.3 raises and the continuity plan record. It is set in motion only by the decision rights record. That it works is shown by the exercise record. It starts when the procurement plan record is written. It reads the procurement plan, supplier and supply match records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a contingency plan request."
export const e4_2_1_3: Element = {
  id: "4.2.1.3", level: 4, parent: E4_2_1,
  pcf_id: 10283,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: InventoryItem, words: "the supply of materials" }, {
    vital: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    threats: proposed([{ record: Supplier }, { computed: SupplyMatchComputation, from: E4_2_1_4 }], TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed([{ request: ContingencyPlanRequest, raised_by: E4_2_1_3 }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    declared_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    tested: proposed({ record: Exercise }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContingencyPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplyMatch, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to prepare solutions to projected problems", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
