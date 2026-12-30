import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate, SupplierTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1_2, E5_2_2, E5_2_2_5 } from "../../../handles.ts";
import { CoverCapacityGapDecision, ResourcePlan, ResourcePlanComputation, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation, SupplierContract, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { ServiceSystem } from "../../../../../records/types/service-system.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20055, name: "Identify critical resources and supplier capacity"
// APQC PCF 8.0, element 20055, definition: "Realizing critical resources required to perform and carry out customer needs. Engage with suppliers to fulfill those needs, if necessary. Identify supplier threshold for performing those needs."
// Ours, printed from the slots below, name: "Identify the resources for services that would stop without them"
// Ours, printed from the slots below, definition: "Identify the resources for services that would stop without them, so that the work of services that would stop without them is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the service system record and resource plan, which activity 5.2.2.5 computes. What is there is stated by the service system record and the supplier record. When it is needed is stated by service demand, which activity 5.2.1.2 computes. Where it comes from is stated by the supplier record, the fixed asset record and the lease record. What it costs is stated by the supplier contract record and the lease record. What happens when there is not enough is stated by the cover capacity gap decision. Its other object is each supplier of critical parts and skills, so that the business can count on where critical parts and skills comes from, and on what it pays for it. The person or organization is stated by the supplier record. What it supplies is stated by the supplier record. On what terms is stated by the supplier contract record. How well it does is seen from supplier performance, which activity 4.2.5.2 computes. How far the business relies on it is stated by the supplier record. Who could replace it is stated by the supplier record. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the service demand, service system and supplier records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes resource plan."
export const e5_2_2_5: Element = {
  id: "5.2.2.5", level: 4, parent: E5_2_2,
  pcf_id: 20055,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceSystem, words: "services that would stop without them" }, {
    what: proposed([{ record: ServiceSystem }, { computed: ResourcePlanComputation, from: E5_2_2_5 }], TEMPLATE_DRAFT),
    have: proposed([{ record: ServiceSystem }, { record: Supplier }], TEMPLATE_DRAFT),
    when: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    from: proposed([{ record: Supplier }, { record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    cost: proposed([{ record: SupplierContract }, { record: Lease }], TEMPLATE_DRAFT),
    short: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(SupplierTemplate, { of: Supplier, words: "critical parts and skills" }, {
      who: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      supplies: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      terms: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
      does: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
      relied_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      instead: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceSystem, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to perform and carry out customer needs", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
