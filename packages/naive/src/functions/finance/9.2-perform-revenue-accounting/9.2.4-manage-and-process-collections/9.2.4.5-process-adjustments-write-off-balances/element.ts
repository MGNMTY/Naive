import { E9_2_4, E9_3_2_8 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, FinanceAgent, Receivables, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10808, name: "Process adjustments/write off balances"
// APQC PCF 8.0, element 10808, definition: "Maintaining reserves for write-offs and adjustments. Adjust or write off certain expenses and losses."
// Ours, printed from the slots below, name: "Adjust the accounts for customer debt that is lowered or written off"
// Ours, printed from the slots below, definition: "Adjust the accounts for customer debt that is lowered or written off, so that what came in and went out for customer debt that is lowered or written off can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the collection decision and the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record and the decision rights record. It starts when the decision record record is written or the invoice record is written. It reads the decision record, receivables and invoice records. It is held to the policy and decision rights records. The finance agent performs it. It writes the journal entry record."
export const e9_2_4_5: Element = {
  id: "9.2.4.5", level: 4, parent: E9_2_4,
  pcf_id: 10808,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("adjust", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Receivables, words: "customer debt that is lowered or written off" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ decision: CollectionDecision }, { record: Invoice }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed([{ record: Permission }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Policy, source: E9_2_4 },
    { ref: DecisionRights, source: E9_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
