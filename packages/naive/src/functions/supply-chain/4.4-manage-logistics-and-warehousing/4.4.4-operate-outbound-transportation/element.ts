import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_7_3, E13_8_10, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9_1_3, E9_6_1 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CarrierPerformance, CarrierPerformanceComputation, CustomsDeclarationRequest, FleetRequest, FreightAudit, FreightAuditComputation, FunctionSwitchControl, InvoiceDiscrepancyRequest, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4_4, E4_4_4_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ShipmentPacked = owed("shipment-packed", "trigger", "an event with no module yet", "a shipment is packed");
const CarrierInvoiceArrived = owed("carrier-invoice-arrived", "trigger", "an event with no module yet", "a carrier invoice arrives");

// APQC PCF 8.0, element 10341, name: "Operate outbound transportation"
// APQC PCF 8.0, element 10341, definition: "Creating a plan that specifies the schedule and system for transportation and delivery of the outbound products, as well as tracking the performance of the carrier delivery system. Conduct vehicle management and processing of all carrier-related documents. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for carrying goods out to customers"
// Ours, printed from the slots below, definition: "Run the process for carrying goods out to customers, so that carrying goods out to customers comes out the same way each time, whoever does the work. What starts it is stated by the shipment record and the sales order record. What it takes in is stated by the supplier record and the fixed asset record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the procurement plan record. What comes out is stated by the shipment record. Whether it goes right is seen from carrier performance, which activity 4.4.4.2 computes. Who answers for it is stated by the process record. It starts when a shipment is packed or a carrier invoice arrives. It reads the sales order, invoice, fixed asset, supplier, procurement plan and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a customs declaration request, a fleet request and an invoice discrepancy request. It computes carrier performance and freight audit."
export const e4_4_4: Element = {
  id: "4.4.4", level: 3, parent: E4_4,
  pcf_id: 10341,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "carrying goods out to customers" }, {
    start: proposed([{ record: Shipment }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Supplier }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CarrierPerformance, type: "computed", place: "inside", by: CarrierPerformanceComputation },
    { record: FreightAudit, type: "computed", place: "inside", by: FreightAuditComputation },
    { record: CustomsDeclarationRequest, type: "stored", place: "inside" },
    { record: FleetRequest, type: "stored", place: "inside" },
    { record: InvoiceDiscrepancyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ShipmentPacked },
    { kind: "event", ref: CarrierInvoiceArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_6_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E9_1_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
