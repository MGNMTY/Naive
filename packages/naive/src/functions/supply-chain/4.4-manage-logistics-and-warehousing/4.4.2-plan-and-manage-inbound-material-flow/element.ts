import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CloseReturnRequest, CustomsDeclarationRequest, FunctionSwitchControl, InboundPerformance, InboundPerformanceComputation, SupplierContract, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4_3_2, E4_4, E4_4_2_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const PurchaseOrderConfirmed = owed("purchase-order-confirmed", "trigger", "an event with no module yet", "a purchase order is confirmed");
const ReturnAuthorised = owed("return-authorised", "trigger", "an event with no module yet", "a return is authorised");

// APQC PCF 8.0, element 20936, name: "Plan and manage inbound material flow"
// APQC PCF 8.0, element 20936, definition: "Creating and executing a strategy for all the internal activities related to the flow/transfer of inbound materials. This process includes planning inbound material receipts, managing inbound material flow, monitoring inbound delivery performance, managing the flow of returned products, controlling the quality of returned parts, and salvaging or repairing returned products. Suggested KPI"
// Ours, printed from the slots below, name: "Run the process for bringing in goods that were bought or sent back"
// Ours, printed from the slots below, definition: "Run the process for bringing in goods that were bought or sent back, so that bringing in goods that were bought or sent back comes out the same way each time, whoever does the work. What starts it is stated by the purchase order record and the return authorisation record. What it takes in is stated by the purchase order record, the supplier record and the return authorisation record. The steps are stated by the process record. The rules it is held to are stated by the supplier contract record and the procurement plan record. What comes out is stated by the shipment record. Whether it goes right is seen from inbound performance, which activity 4.4.2.3 computes. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the purchase order, supplier, supplier contract and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request and a request to close return. It computes inbound performance."
export const e4_4_2: Element = {
  id: "4.4.2", level: 3, parent: E4_4,
  pcf_id: 20936,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "bringing in goods that were bought or sent back" }, {
    start: proposed([{ record: PurchaseOrder }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    uses: proposed([{ record: PurchaseOrder }, { record: Supplier }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: SupplierContract }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ computed: InboundPerformanceComputation, from: E4_4_2_3 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: InboundPerformance, type: "computed", place: "inside", by: InboundPerformanceComputation },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
    { record: CloseReturnRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PurchaseOrderConfirmed },
    { kind: "event", ref: ReturnAuthorised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
