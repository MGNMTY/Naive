import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9_1_5, E9_3_2, E9_3_4, E9_6, E9_7_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, Payables, PayablesComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const BillArrived = owed("bill-arrived", "trigger", "an event with no module yet", "a bill arrives");
const BillDue = owed("bill-due", "trigger", "a schedule with no module yet", "a bill falls due");

// APQC PCF 8.0, element 10756, name: "Process accounts payable (AP)"
// APQC PCF 8.0, element 10756, definition: "Processing payments of operating expenses and other supplier charges. This includes the development of policies and procedures around processing of accounts payable and all operations. This process is often supported by key technology enablers."
// Ours, printed from the slots below, name: "Settle each transaction for the bills suppliers send"
// Ours, printed from the slots below, definition: "Settle each transaction for the bills suppliers send, so that the money for the bills suppliers send moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record. What entitles it is stated by the purchase order record and the invoice record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when a bill arrives or a bill falls due. It reads the supplier, purchase order, invoice, money account, spend register, tax registration and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the payment, invoice and journal entry records. It raises a request to connect a supplier's e-invoicing. It computes payables."
export const e9_6_1: Element = {
  id: "9.6.1", level: 3, parent: E9_6,
  pcf_id: 10756,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "the bills suppliers send" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: Invoice, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Payables, type: "computed", place: "inside", by: PayablesComputation },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Interaction, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BillArrived },
    { kind: "schedule", ref: BillDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_7_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
