import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_10, E9_10_4, E9_3_2, E9_3_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { Founder } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";

const ForeignCurrencyInvoiceRecorded = owed("foreign-currency-invoice-recorded", "trigger", "an event with no module yet", "an invoice is in another currency");
const ForeignCurrencyBillRecorded = owed("foreign-currency-bill-recorded", "trigger", "an event with no module yet", "a bill is in another currency");
const ForeignCurrencyPaymentRecorded = owed("foreign-currency-payment-recorded", "trigger", "an event with no module yet", "a payment is in another currency");

// APQC PCF 8.0, element 10768, name: "Manage transactions"
// APQC PCF 8.0, element 10768, definition: "Managing any transfer of funds in the course of conducting cross-border trades or investments, including conversion across currencies. Find the most suitable alternative for making payments, while saving taxes and avoiding any unwarranted regulation, with the objective of protecting capital."
// Ours, printed from the slots below, name: "Convert and pay each transaction for a purchase or sale in another currency"
// Ours, printed from the slots below, definition: "Convert and pay each transaction for a purchase or sale in another currency, so that the money for a purchase or sale in another currency moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record and the payment record. How much is stated by the invoice record, the payment record and the exchange rate record. What entitles it is stated by the invoice record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when an invoice is in another currency, a bill is in another currency or a payment is in another currency. It reads the exchange rate, invoice, payment and money account records. It is held to the decision rights record. The founder performs it. It writes the journal entry and payment records."
export const e9_10_2: Element = {
  id: "9.10.2", level: 3, parent: E9_10,
  pcf_id: 10768,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("convert and pay", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: ExchangeRate, words: "a purchase or sale in another currency" }, {
    parties: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed([{ record: Invoice }, { record: Payment }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    reason: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ExchangeRate, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ForeignCurrencyInvoiceRecorded },
    { kind: "event", ref: ForeignCurrencyBillRecorded },
    { kind: "event", ref: ForeignCurrencyPaymentRecorded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_10_4,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
