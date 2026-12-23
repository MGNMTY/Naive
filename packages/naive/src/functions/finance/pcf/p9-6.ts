// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ExpenseClaim } from "../../../records/types/expense-claim.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10733, name: "Process accounts payable and expense reimbursements"
// APQC PCF 8.0, element 10733, definition: "Handling bills and reimbursements to be made. Make payments for goods or services taken or used on behalf of the organization. Suggested KPIs"
// Ours, printed from the slots below, name: "Settle each transaction for what the business owes its suppliers and its own people"
// Ours, printed from the slots below, definition: "Settle each transaction for what the business owes its suppliers and its own people, so that the money for what the business owes its suppliers and its own people moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record and the expense claim record. How much is stated by the invoice record and the expense claim record. What entitles it is stated by the invoice record and the expense claim record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when a bill arrives, a bill falls due, a person submits an expense claim, a person asks for a card or a card statement closes. It reads the supplier, purchase order, ledger account, tax registration, people, connection and spend register records. It is held to the expense policy, card policy, delegation and decision rights records. The finance agent performs it. It writes the invoice, journal entry, payment, financial instrument, money account, expense claim and policy records. It records the card request decision. It raises a request to connect a supplier's e-invoicing. It computes payables."
export const e9_6: Element = {
  id: "9.6", level: 2, parent: E9,
  pcf_id: 10733,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "what the business owes its suppliers and its own people" }, {
    parties: proposed([{ record: Invoice }, { record: ExpenseClaim }], TEMPLATE_DRAFT),
    amount: proposed([{ record: Invoice }, { record: ExpenseClaim }], TEMPLATE_DRAFT),
    reason: proposed([{ record: Invoice }, { record: ExpenseClaim }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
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
