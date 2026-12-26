import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate, ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContingencyPlanRequest, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_3, E4_2_1_3, E4_4_3_1 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupplierCapacity } from "../../../../../records/types/supplier-capacity.record.ts";

// APQC PCF 8.0, element 10244, name: "Identify critical materials and supplier capacity"
// APQC PCF 8.0, element 10244, definition: "Identifying principal materials needed for the manufacturing process and the levels of supply that may be ensured for them. Determine the essential and crucial inventory items required for the smooth functioning of all manufacturing processes. Estimate the average, peak, and baseline capacities of various vendors and suppliers. Establish the capability of individual suppliers from the market and the vendors."
// Ours, printed from the slots below, name: "Identify the resources for production that stops when a key material runs out"
// Ours, printed from the slots below, definition: "Identify the resources for production that stops when a key material runs out, so that the work of production that stops when a key material runs out is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the procurement plan record and the bill of materials record. What is there is stated by stock position, which activity 4.4.3.1 computes. When it is needed is stated by the procurement plan record. Where it comes from is stated by the supplier record. What it costs is stated by the bill of materials record. What happens when there is not enough is stated by a contingency plan request that activity 4.2.1.3 raises. Its other object is the capability for supplying the key materials, so that the business can do what supplying the key materials asks of it when it is needed. What it lets the business do is stated by the supplier record. How well it can do it today is stated by the procurement plan record. How well it needs to is stated by the procurement plan record. It rests on the supplier record. What the shortfall costs is stated by nothing, because no record says what it costs when a supplier delivers too little. Who answers for it is stated by the procurement plan record. It starts when a demand forecast is recorded, a bill of materials changes or a supplier's capacity changes. It reads the procurement plan, bill of materials and supplier records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the supplier capacity and procurement plan records."
export const e4_1_3_3: Element = {
  id: "4.1.3.3", level: 4, parent: E4_1_3,
  pcf_id: 10244,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: BillOfMaterials, words: "production that stops when a key material runs out" }, {
    what: proposed([{ record: ProcurementPlan }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    have: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    short: proposed({ request: ContingencyPlanRequest, raised_by: E4_2_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(CapabilityTemplate, { of: Supplier, words: "supplying the key materials" }, {
      does: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      level: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
      needed: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
      rests_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      shortfall: proposed({ none: "no record says what it costs when a supplier delivers too little" }, TEMPLATE_DRAFT),
      owner: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: [{ record: SupplierCapacity, type: "stored", place: "inside" }, { record: ProcurementPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
