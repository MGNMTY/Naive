import { E9_7_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, InHouseAccountStatementDocument, TreasuryPolicyControl } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10901, name: "Manage in-house bank accounts for subsidiaries"
// APQC PCF 8.0, element 10901, definition: "Maintaining subsidiaries' company accounts opened with bank inside the corporation. Manage different financial services provided by in-house bank structure for parent companies' subsidiaries or branches."
// Ours, printed from the slots below, name: "Open and keep the accounts for each subsidiary that banks with the parent company"
// Ours, printed from the slots below, definition: "Open and keep the accounts for each subsidiary that banks with the parent company, so that what came in and went out for each subsidiary that banks with the parent company can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record and the money account record. What is posted to it is stated by the payment record. What it stands at is the in-house account statement record. It is agreed with the journal entry record. When it is closed is stated by the money account record. Who may post to it is stated by nothing, because no record says who may post to a subsidiary's account. It starts when a second legal entity is added or a period ends. It reads the money account and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the money account record."
export const e9_7_3_1: Element = {
  id: "9.7.3.1", level: 4, parent: E9_7_3,
  pcf_id: 10901,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("open and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "each subsidiary that banks with the parent company" }, {
    holds: proposed([{ record: LedgerAccount }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    entries: proposed({ record: Payment }, TEMPLATE_DRAFT),
    balance: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    proof: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    closed: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no record says who may post to a subsidiary's account" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MoneyAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
