import { E9_7_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TreasuryPolicyControl } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10906, name: "Calculate interest and fees for in-house bank accounts"
// APQC PCF 8.0, element 10906, definition: "Computing all expenses paid to and receivables collected over the organization's banking activity. Calculate all charges and receivables, towards interest, fees, and any other payments over its own bank accounts. Record transactions in the books of accounts."
// Ours, printed from the slots below, name: "Work out the cost of banking with the parent company"
// Ours, printed from the slots below, definition: "Work out the cost of banking with the parent company, so that the business knows what banking with the parent company really takes, and whether it is worth it. The amount is stated by the journal entry record. What makes it go up or down is stated by the policy record and the money account record. What it buys is stated by the money account record. What it is charged to is stated by the ledger account record. What is done about it is stated by nothing, because the design posts the charge and names no one who acts on it. It starts when the money account record is written or the payment record is written. It reads the money account, payment, journal entry and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the journal entry record."
export const e9_7_3_6: Element = {
  id: "9.7.3.6", level: 4, parent: E9_7_3,
  pcf_id: 10906,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.36), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: JournalEntry, words: "banking with the parent company" }, {
    amount: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Policy }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    buys: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design posts the charge and names no one who acts on it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
