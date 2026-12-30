import { E9_2_4, E9_2_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, FinanceAgent, RecoveryRequest } from "../../../../shared/owed.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 14007, name: "Perform recovery workout"
// APQC PCF 8.0, element 14007, definition: "Renegotiating the terms of a loan agreement in order to recoup money from a default account."
// Ours, printed from the slots below, name: "Raise each request for legal help to recover money a customer will not pay"
// Ours, printed from the slots below, definition: "Raise each request for legal help to recover money a customer will not pay, so that whoever asks for legal help to recover money a customer will not pay gets a fair answer in time. Who asks is stated by a recovery request that activity 9.2.4.6 raises. What is asked is stated by a recovery request that activity 9.2.4.6 raises. What entitles them to it is stated by the collection decision and the policy record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the legal matter record. It starts when the decision record record is written, the invoice record is written or the journal entry record is written. It reads the decision record, invoice, payment, customer and journal entry records. It is held to the policy record. The finance agent performs it. It writes the request and financial instrument records."
export const e9_2_4_6: Element = {
  id: "9.2.4.6", level: 4, parent: E9_2_4,
  pcf_id: 14007,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: LegalMatter, words: "legal help to recover money a customer will not pay" }, {
    asker: proposed({ request: RecoveryRequest, raised_by: E9_2_4_6 }, TEMPLATE_DRAFT),
    asked: proposed({ request: RecoveryRequest, raised_by: E9_2_4_6 }, TEMPLATE_DRAFT),
    entitled: proposed([{ decision: CollectionDecision }, { record: Policy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Request, type: "stored", place: "inside" },
    { record: FinancialInstrument, type: "stored", place: "inside" },
  ], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Customer, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: proposed([{ ref: Policy, source: E9_2_4 }], PROGRAM_SLOTS),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("recoup money from a default account", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
