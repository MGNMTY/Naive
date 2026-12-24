import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CarrierPerformanceComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_1, E4_4_4_2 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10343, name: "Translate customer service requirements into logistics requirements"
// APQC PCF 8.0, element 10343, definition: "Determining the requirements for managing the flow of things between the point of origin and the point of consumption by assessing the service requirements of the customers."
// Ours, printed from the slots below, name: "Write each requirement of a delivery service that keeps what customers are promised"
// Ours, printed from the slots below, definition: "Write each requirement of a delivery service that keeps what customers are promised, so that whoever makes a delivery service that keeps what customers are promised, and whoever checks it, mean the same thing by done. What must hold is stated by the procurement plan record. Where it comes from is stated by the support policy record. What must meet it is stated by the procurement plan record and the supplier record. By when it must hold is stated by the procurement plan record. That it holds is shown by carrier performance, which activity 4.4.4.2 computes. It is changed or dropped only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the support policy and procurement plan records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan record."
export const e4_4_1_1: Element = {
  id: "4.4.1.1", level: 4, parent: E4_4_1,
  pcf_id: 10343,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.49), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ProcurementPlan, words: "a delivery service that keeps what customers are promised" }, {
    must_hold: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    check: proposed({ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
