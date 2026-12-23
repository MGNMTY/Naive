import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContingencyPlanRequest, SupplyChainAgent, SupplyMatch, SupplyMatchComputation } from "../../../../shared/owed.ts";
import { E4_2_1, E4_2_1_3, E4_2_1_4 } from "../../../handles.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10284, name: "Match needs to supply capabilities"
// APQC PCF 8.0, element 10284, definition: "Synchronizing the requirements of materials and services and the capacity of suppliers for providing these materials and services. Revamp the procurement needs of the company in consideration of the capabilities of the suppliers."
// Ours, printed from the slots below, name: "Make the assessment of suppliers' ability to meet the business's needs"
// Ours, printed from the slots below, definition: "Make the assessment of suppliers' ability to meet the business's needs, so that whether suppliers' ability to meet the business's needs is good enough is known from evidence, and something is done about it. What is looked at is stated by the supplier record. It is held against the procurement plan record. The evidence is stated by the supplier record. What was found is stated by supply match, which activity 4.2.1.4 computes. Who judges is stated by nothing, because code compares needs with suppliers, and no person judges the match. What is done about it is stated by the procurement plan record and a contingency plan request that activity 4.2.1.3 raises. It starts when the procurement plan record is written. It reads the procurement plan and supplier records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes supply match."
export const e4_2_1_4: Element = {
  id: "4.2.1.4", level: 4, parent: E4_2_1,
  pcf_id: 10284,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Supplier, words: "suppliers' ability to meet the business's needs" }, {
    of: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    against: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    found: proposed({ computed: SupplyMatchComputation, from: E4_2_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares needs with suppliers, and no person judges the match" }, TEMPLATE_DRAFT),
    next: proposed([{ record: ProcurementPlan }, { request: ContingencyPlanRequest, raised_by: E4_2_1_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplyMatch, type: "computed", place: "inside", by: SupplyMatchComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
