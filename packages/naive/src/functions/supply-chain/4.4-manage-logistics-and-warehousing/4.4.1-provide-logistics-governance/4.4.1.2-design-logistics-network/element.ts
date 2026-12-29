import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CarrierPerformanceComputation, InboundPerformanceComputation, SupplyChainAgent, TransportCostComputation } from "../../../../shared/owed.ts";
import { E4_4_1, E4_4_1_5, E4_4_2_3, E4_4_4_2 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10344, name: "Design logistics network"
// APQC PCF 8.0, element 10344, definition: "Developing a network for logistical activities. Create a network of entities through which materials and information flow, encompassing all related activities associated with the flow of transformation of products."
// Ours, printed from the slots below, name: "Draw up the design of the network of places and carriers that goods pass through"
// Ours, printed from the slots below, definition: "Draw up the design of the network of places and carriers that goods pass through, so that whoever makes the network of places and carriers that goods pass through knows what to make, and it does what it is for once made. What it must do is stated by the procurement plan record. Its parts, and how they fit, are stated by the procurement plan record and the supplier record. How it behaves in use is stated by transport cost, which activity 4.4.1.5 computes. What it must stay within is stated by the production strategy record. Why this was chosen is stated by the procurement plan record. That it works is shown by inbound performance, which activity 4.4.2.3 computes and carrier performance, which activity 4.4.4.2 computes. It is approved only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the procurement plan, production strategy, supplier and relationship records. It is held to the decision rights record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_4_1_2: Element = {
  id: "4.4.1.2", level: 4, parent: E4_4_1,
  pcf_id: 10344,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProcurementPlan, words: "the network of places and carriers that goods pass through" }, {
    does: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: TransportCostComputation, from: E4_4_1_5 }, TEMPLATE_DRAFT),
    limits: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    why: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    shown_by: proposed([{ computed: InboundPerformanceComputation, from: E4_4_2_3 }, { computed: CarrierPerformanceComputation, from: E4_4_4_2 }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
