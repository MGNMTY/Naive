import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FreightAudit, FreightAuditComputation, InvoiceDiscrepancyRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_4, E4_4_4_4 } from "../../../handles.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10363, name: "Process and audit carrier invoices and documents"
// APQC PCF 8.0, element 10363, definition: "Organizing and inspecting all account statements and any other documentation for the carriers used in delivery. Create, manage, and inspect all documents related to the financial, regulatory, and administrative accounts of all the carriers/freights. Generate receipts for all freight transactions."
// Ours, printed from the slots below, name: "Run the controls on the bills and papers carriers send"
// Ours, printed from the slots below, definition: "Run the controls on the bills and papers carriers send, so that a mistake or a fraud in the bills and papers carriers send is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the invoice record and the shipment record. It is performed by nothing, because no record says who or what checked a carrier bill. When it runs is stated by the invoice record. That it ran is shown by freight audit, which activity 4.4.4.4 computes. What follows when it fails is stated by an invoice discrepancy request that activity 4.4.4.4 raises. It starts when the shipment record is written. It reads the invoice, shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It raises an invoice discrepancy request. It computes freight audit."
export const e4_4_4_4: Element = {
  id: "4.4.4.4", level: 4, parent: E4_4_4,
  pcf_id: 10363,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Invoice, words: "the bills and papers carriers send" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed([{ record: Invoice }, { record: Shipment }], TEMPLATE_DRAFT),
    by: proposed({ none: "no record says who or what checked a carrier bill" }, TEMPLATE_DRAFT),
    when: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: FreightAuditComputation, from: E4_4_4_4 }, TEMPLATE_DRAFT),
    failed: proposed({ request: InvoiceDiscrepancyRequest, raised_by: E4_4_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FreightAudit, type: "computed", place: "inside", by: FreightAuditComputation },
    { record: InvoiceDiscrepancyRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
