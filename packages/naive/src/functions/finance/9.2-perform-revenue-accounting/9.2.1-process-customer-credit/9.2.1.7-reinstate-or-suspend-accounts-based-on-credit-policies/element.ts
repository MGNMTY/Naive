import { E9_2_1, E9_2_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountStatusRequest, CreditDecision, FinanceAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10793, name: "Reinstate or suspend accounts based on credit policies"
// APQC PCF 8.0, element 10793, definition: "Closing or restarting accounts according to changes made in credit policies."
// Ours, printed from the slots below, name: "Raise each request for a customer's credit account to be suspended or opened again"
// Ours, printed from the slots below, definition: "Raise each request for a customer's credit account to be suspended or opened again, so that whoever asks for a customer's credit account to be suspended or opened again gets a fair answer in time. Who asks is stated by an account status request that activity 9.2.1.7 raises. What is asked is stated by an account status request that activity 9.2.1.7 raises. What entitles them to it is stated by the credit decision and the policy record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the customer account record. It starts when the decision record record is written. It reads the decision record, customer, invoice, payment and journal entry records. It is held to the policy record. The finance agent performs it. It writes the request record."
export const e9_2_1_7: Element = {
  id: "9.2.1.7", level: 4, parent: E9_2_1,
  pcf_id: 10793,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: CustomerAccount, words: "a customer's credit account to be suspended or opened again" }, {
    asker: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
    entitled: proposed([{ decision: CreditDecision }, { record: Policy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Customer, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: proposed([{ ref: Policy, source: E9_2_1 }], PROGRAM_SLOTS),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
