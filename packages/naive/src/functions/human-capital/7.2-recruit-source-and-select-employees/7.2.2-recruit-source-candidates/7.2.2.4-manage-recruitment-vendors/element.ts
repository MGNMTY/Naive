import { E7_2_2, E7_2_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SupplierTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, RecruitmentVendorRequest, SupplierContract, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10455, name: "Manage recruitment vendors"
// APQC PCF 8.0, element 10455, definition: "Establishing and maintaining relationships with recruitment vendors (suppliers). Create and maintain relationships with third-party agencies such as staffing and firms to expand. Use these relationships to implement the sourcing process effectively."
// Ours, printed from the slots below, name: "Manage each supplier of recruiting help"
// Ours, printed from the slots below, definition: "Manage each supplier of recruiting help, so that the business can count on where recruiting help comes from, and on what it pays for it. The person or organization is stated by a recruitment vendor request that activity 7.2.2.4 raises and the supplier record. What it supplies is stated by the supplier record. On what terms is stated by the supplier contract record. How well it does is seen from supplier performance, which activity 4.2.5.2 computes. How far the business relies on it is stated by the supplier record. Who could replace it is stated by the supplier record. It starts when the job requisition record is written. It reads the job requisition and budget records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It raises a recruitment vendor request."
export const e7_2_2_4: Element = {
  id: "7.2.2.4", level: 4, parent: E7_2_2,
  pcf_id: 10455,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SupplierTemplate, { of: Supplier, words: "recruiting help" }, {
    who: proposed([{ request: RecruitmentVendorRequest, raised_by: E7_2_2_4 }, { record: Supplier }], TEMPLATE_DRAFT),
    supplies: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    terms: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    does: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
    relied_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    instead: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RecruitmentVendorRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
