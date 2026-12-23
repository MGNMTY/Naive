// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E4, E4_4_2_3, E4_4_3_5, E4_4_4_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CarrierPerformanceComputation = owed("carrier-performance", "computation", "a computation with no module yet");
const InboundPerformanceComputation = owed("inbound-performance", "computation", "a computation with no module yet");
const InventoryAccuracyComputation = owed("inventory-accuracy", "computation", "a computation with no module yet");

// APQC PCF 8.0, element 10219, name: "Manage logistics and warehousing"
// APQC PCF 8.0, element 10219, definition: "Administering and overseeing all activities related to logistics and warehousing. Outline and establish a strategy for the logistics function. Plan and administer the flow of inbound materials. Administer the operational activities of warehousing and outbound transportation. Manage reverse logistics including returns and exchanges. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for storing goods and moving them in and out"
// Ours, printed from the slots below, definition: "Run the process for storing goods and moving them in and out, so that storing goods and moving them in and out comes out the same way each time, whoever does the work. What starts it is stated by the purchase order record, the sales order record and the return authorisation record. What it takes in is stated by the inventory item record, the lot record and the supplier record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the procurement plan record. What comes out is stated by the shipment record and the stock count record. Whether it goes right is seen from inventory accuracy, which activity 4.4.3.5 computes, carrier performance, which activity 4.4.4.2 computes and inbound performance, which activity 4.4.2.3 computes. Who answers for it is stated by the process record. It starts when logistics and warehousing switches on, the support policy changes, transport cost crosses a line, a purchase order is confirmed, a return is authorised, a delivery arrives, a sales order is accepted, a stock count falls due, a shipment is packed, a carrier invoice arrives or an outbound shipment needs last mile delivery. It reads the support policy, production strategy, supplier contract, return authorisation, inventory item, lot, purchase order, production order, invoice, fixed asset, sales order, support case, supplier and relationship records. It is held to the decision rights and function switch records. The supply chain agent performs it. It writes the procurement plan, policy, stock count and shipment records. It raises an outsourcing request, a measures request, a request to close return, a customs declaration request, a fleet request, an invoice discrepancy request and a shift schedule request. It computes transport cost, inbound performance, stock position, product availability, inventory accuracy, third party performance, carrier performance, freight audit and last mile quality."
export const e4_4: Element = {
  id: "4.4", level: 2, parent: E4,
  pcf_id: 10219,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "storing goods and moving them in and out" }, {
    start: proposed([{ record: PurchaseOrder }, { record: SalesOrder }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    uses: proposed([{ record: InventoryItem }, { record: Lot }, { record: Supplier }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    result: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    watched: proposed([{ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, { computed: CarrierPerformanceComputation, from: E4_4_4_2 }, { computed: InboundPerformanceComputation, from: E4_4_2_3 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
