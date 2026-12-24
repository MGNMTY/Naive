import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_2_1, E4_2_5_2 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 21616, name: "Collaborate with suppliers to align with long term business goals"
// APQC PCF 8.0, element 21616, definition: "Collaborating with the suppliers of materials and services in order to determine new opportunities for sourcing, share market insights, manage risk, identify and align supplier capabilities with long-term business goals."
// Ours, printed from the slots below, name: "Agree each goal for long-term work with key suppliers"
// Ours, printed from the slots below, definition: "Agree each goal for long-term work with key suppliers, so that everyone working on long-term work with key suppliers can tell what is meant to become true, and whether it has. What is true once it is met is stated by the procurement plan record. The figure that shows it is stated by supplier performance, which activity 4.2.5.2 computes. The date it is meant for is stated by the procurement plan record. Who answers for it is stated by the procurement plan record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the goal and supplier records. It is held to the function switch and decision rights records. The founder performs it. It writes the procurement plan record."
export const e4_2_1_7: Element = {
  id: "4.2.1.7", level: 4, parent: E4_2_1,
  pcf_id: 21616,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("agree", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Supplier, words: "long-term work with key suppliers" }, {
    true_when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    measure: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to align with long term business goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
