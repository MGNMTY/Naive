import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SupplierContract, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_1_3, E4_2_5_2 } from "../../../handles.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10243, name: "Collaborate with supplier and contract manufacturers"
// APQC PCF 8.0, element 10243, definition: "Collaborating with vendors and contractual manufacturers with the objective of ensuring a continual supply of raw materials and spares. Leverage long-term connections/relationships with various suppliers, and cultivate new ones. Track the activities of all vendors. Receive regular updates to prepare for any fluctuations in supply."
// Ours, printed from the slots below, name: "Gather the information about what suppliers and contract manufacturers promise to deliver, and when"
// Ours, printed from the slots below, definition: "Gather the information about what suppliers and contract manufacturers promise to deliver, and when, so that anyone who may see it can rely on what is on record about what suppliers and contract manufacturers promise to deliver, and when. What it says is stated by the procurement plan record. Where it comes from is stated by the supplier record and the supplier contract record. What it is used for is stated by the procurement plan record. That it is right is shown by supplier performance, which activity 4.2.5.2 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the procurement plan, supplier and supplier contract records. It is held to the function switch and labor and materials policy records. The founder performs it. It writes the procurement plan record."
export const e4_1_3_2: Element = {
  id: "4.1.3.2", level: 4, parent: E4_1_3,
  pcf_id: 10243,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: SupplierContract, words: "what suppliers and contract manufacturers promise to deliver, and when" }, {
    holds: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: SupplierContract }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    correct: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to prepare for any fluctuations in supply", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
