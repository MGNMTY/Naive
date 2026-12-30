import { E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9, E9_1_5, E9_2, E9_2_3_4, E9_3_2, E9_3_4, E9_7_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ArPolicyControl, BankSyncReportedMoneyIn, FinanceAgent, Receivables, ReceivablesComputation } from "../../../shared/owed.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { ElementOwners } from "../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { PaymentApplication } from "../../../../records/types/payment-application.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 10744, name: "Process accounts receivable (AR)"
// APQC PCF 8.0, element 10744, definition: "Processing payments due from customers. This includes all processing of funds received, whether by check or electronically. This does not include the generation of invoices."
// Ours, printed from the slots below, name: "Run the process for taking in customers' payments and matching them to bills"
// Ours, printed from the slots below, definition: "Run the process for taking in customers' payments and matching them to bills, so that taking in customers' payments and matching them to bills comes out the same way each time, whoever does the work. What starts it is stated by the connection record and the money account record. What it takes in is stated by the money account record and the invoice record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the payment record and the journal entry record. Whether it goes right is seen from receivables, which activity 9.2.3.4 computes. Who answers for it is stated by the process record and the element owners record. It starts when the bank sync reports money in. It reads the invoice, journal entry, money account, connection and customer records. It is held to the AR policy record. The finance agent performs it. It writes the payment, policy, journal entry and payment application records. It computes receivables."
export const e9_2_3: Element = {
  id: "9.2.3", level: 3, parent: E9_2,
  pcf_id: 10744,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Payment, words: "taking in customers' payments and matching them to bills" }, {
    start: proposed([{ record: Connection }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    uses: proposed([{ record: MoneyAccount }, { record: Invoice }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Payment }, { record: JournalEntry }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: Receivables, type: "computed", place: "inside", by: ReceivablesComputation },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: PaymentApplication, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Customer, place: "inside" },
  ], VIEW_AND_PROGRAM),
  controls: proposed([{ ref: ArPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: BankSyncReportedMoneyIn }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
