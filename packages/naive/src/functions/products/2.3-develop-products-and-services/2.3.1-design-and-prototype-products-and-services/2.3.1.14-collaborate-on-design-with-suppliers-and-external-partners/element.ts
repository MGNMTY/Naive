import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1, E2_3_1_14 } from "../../../handles.ts";
import { ProductsAgent, SupplierCollaborationRequest, SupplierContract, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10092, name: "Collaborate on design with suppliers and external partners"
// APQC PCF 8.0, element 10092, definition: "Interacting with suppliers and manufactures to determine design decisions. Collaborate with vendors, suppliers, contractors, and subcontractors to verify feasibility of co-producing the prototype's design. Ensure that efforts can be coordinated with other stakeholders in the organization's supply chain ecosystem at the time of manufacturing, producing, or packaging the finished product/service."
// Ours, printed from the slots below, name: "Build the relationship with a supplier who helps design a product"
// Ours, printed from the slots below, definition: "Build the relationship with a supplier who helps design a product, so that a supplier who helps design a product and the business both keep getting what they stay for. The other side is stated by the supplier record. What the business gets from it is stated by the supplier record and a supplier collaboration request that activity 2.3.1.14 raises. What the business owes them is stated by the supplier contract record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes. It starts when the product capability record is written. It reads the product capability, requirement and supplier records. It is held to the requirement and decision rights records. The products agent performs it. It raises a supplier collaboration request."
export const e2_3_1_14: Element = {
  id: "2.3.1.14", level: 4, parent: E2_3_1,
  pcf_id: 10092,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "a supplier who helps design a product" }, {
    party: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    gives: proposed([{ record: Supplier }, { request: SupplierCollaborationRequest, raised_by: E2_3_1_14 }], TEMPLATE_DRAFT),
    owed: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplierCollaborationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify feasibility of co - producing the prototype 's design", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
