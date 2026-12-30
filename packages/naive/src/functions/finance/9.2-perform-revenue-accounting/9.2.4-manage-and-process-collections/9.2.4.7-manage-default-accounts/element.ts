import { E9_2_3_4, E9_2_4, E9_2_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, Founder, ReceivablesComputation, RecoveryRequest } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 14008, name: "Manage default accounts"
// APQC PCF 8.0, element 14008, definition: "Managing accounts that have not met the requirements agreed upon to pay off outstanding debts."
// Ours, printed from the slots below, name: "Make the decision about a customer who broke an agreement to pay"
// Ours, printed from the slots below, definition: "Make the decision about a customer who broke an agreement to pay, so that the choice about a customer who broke an agreement to pay is made once, by the one who may make it, for reasons that can be read later. The question is stated by the collection decision. What could be chosen is stated by the collection decision. The options are judged by the policy record. What is known about each option is stated by receivables, which activity 9.2.3.4 computes and the payment record. Who may decide is stated by the decision rights record. What follows from it is stated by a recovery request that activity 9.2.4.6 raises and the journal entry record. It starts when the invoice record is written or the journal entry record is written. It reads the contract, invoice, payment and journal entry records. It is held to the policy and decision rights records. The founder performs it. It writes the decision record record."
export const e9_2_4_7: Element = {
  id: "9.2.4.7", level: 4, parent: E9_2_4,
  pcf_id: 14008,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CustomerAccount, words: "a customer who broke an agreement to pay" }, {
    question: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { record: Payment }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: RecoveryRequest, raised_by: E9_2_4_6 }, { record: JournalEntry }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: Contract, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: proposed([
    { ref: Policy, source: E9_2_4 },
    { ref: DecisionRights, source: E9_2_4 },
  ], PROGRAM_SLOTS),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
