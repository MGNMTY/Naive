import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate, InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ProductionNetworkModelComputation, ProductionPerformanceComputation, SupplierPerformanceComputation, SupplyChainAgent, SupplyChainsOwnApprovedPoliciesControl } from "../../../../shared/owed.ts";
import { E4_1_1, E4_1_4_1, E4_2_5_2, E4_3_2_6 } from "../../../handles.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10234, name: "Define production network and supply constraints"
// APQC PCF 8.0, element 10234, definition: "Defining limitations in the ability of the organization's supply chain to deliver a new stock, and creating a network of production stakeholders. Frame and manage relationships within the flow of manufacturing and processing operations. Identify probable supply issues."
// Ours, printed from the slots below, name: "Define the design of the network of sites and suppliers that make the products"
// Ours, printed from the slots below, definition: "Define the design of the network of sites and suppliers that make the products, so that whoever makes the network of sites and suppliers that make the products knows what to make, and it does what it is for once made. What it must do is stated by the production strategy record. Its parts, and how they fit, are stated by the production strategy record and the supplier record. How it behaves in use is stated by production network model, which activity 4.1.4.1 computes. What it must stay within is stated by the constraints record. Why this was chosen is stated by nothing, because no record says why this network was chosen over another. That it works is shown by production performance, which activity 4.3.2.6 computes. It is approved only by the decision rights record. Its other object is the information about how much suppliers can deliver and how soon, so that anyone who may see it can rely on what is on record about how much suppliers can deliver and how soon. What it says is stated by the production strategy record. Where it comes from is stated by the supplier record. What it is used for is stated by the procurement plan record. That it is right is shown by supplier performance, which activity 4.2.5.2 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy, supplier and constraints records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_1_6: Element = {
  id: "4.1.1.6", level: 4, parent: E4_1_1,
  pcf_id: 10234,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: ProductionStrategy, words: "the network of sites and suppliers that make the products" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductionStrategy }, { record: Supplier }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: ProductionNetworkModelComputation, from: E4_1_4_1 }, TEMPLATE_DRAFT),
    limits: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this network was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(InformationTemplate, { of: Supplier, words: "how much suppliers can deliver and how soon" }, {
      holds: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
      source: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      used_for: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
      correct: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
      access: proposed({ record: Permission }, TEMPLATE_DRAFT),
      kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: [{ record: ProductionStrategy, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupplyChainsOwnApprovedPoliciesControl, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
