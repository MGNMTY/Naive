import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SupplierTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SourcingPolicyAndItsControlsControl, SupplierPerformance, SupplierPerformanceComputation, SupplyChainAgent, SupplyMatchComputation } from "../../../../shared/owed.ts";
import { E4_2_1_4, E4_2_3, E4_2_5_2 } from "../../../handles.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10288, name: "Select suppliers"
// APQC PCF 8.0, element 10288, definition: "Evaluating the pros and cons of various suppliers. Choose the most appropriate and cost-effective suppliers on the basis of their material quality, delivery schedules, and costs."
// Ours, printed from the slots below, name: "Choose each supplier of an item or service that has no approved supplier yet"
// Ours, printed from the slots below, definition: "Choose each supplier of an item or service that has no approved supplier yet, so that the business can count on where an item or service that has no approved supplier yet comes from, and on what it pays for it. The person or organization is stated by the supplier record. What it supplies is stated by the supplier record. On what terms is stated by the supplier record. How well it does is seen from supplier performance, which activity 4.2.5.2 computes. How far the business relies on it is stated by the supplier record. Who could replace it is stated by the supplier record and supply match, which activity 4.2.1.4 computes. It starts when a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship or logistics governance asks for a relationship. It reads the procurement plan, quality standard and supplier performance records. It is held to the sourcing policy and its controls record. The supply chain agent performs it. It writes the supplier record."
export const e4_2_3_1: Element = {
  id: "4.2.3.1", level: 4, parent: E4_2_3,
  pcf_id: 10288,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SupplierTemplate, { of: ProcurementPlan, words: "an item or service that has no approved supplier yet" }, {
    who: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    supplies: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    terms: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    does: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    relied_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    instead: proposed([{ record: Supplier }, { computed: SupplyMatchComputation, from: E4_2_1_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: SupplierPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SourcingPolicyAndItsControlsControl, source: E4_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
