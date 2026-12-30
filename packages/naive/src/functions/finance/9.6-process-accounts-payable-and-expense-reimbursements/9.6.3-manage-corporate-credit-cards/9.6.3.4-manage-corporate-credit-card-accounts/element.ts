import { E9_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CardPolicyControl, FinanceAgent } from "../../../../shared/owed.ts";
import { AccountReconciliation } from "../../../../../records/types/account-reconciliation.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ExpenseClaim } from "../../../../../records/types/expense-claim.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20933, name: "Manage corporate credit card accounts"
// APQC PCF 8.0, element 20933, definition: "Handling credit card accounts of business customers."
// Ours, printed from the slots below, name: "Keep the accounts for what was bought on company cards"
// Ours, printed from the slots below, definition: "Keep the accounts for what was bought on company cards, so that what came in and went out for what was bought on company cards can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record and the money account record. What is posted to it is stated by the expense claim record. What it stands at is nothing, because no computation yet gives what is owed on one card. It is agreed with the money account record. When it is closed is stated by nothing, because no record says when a card statement is closed. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the money account record is written. It reads the connection, money account, people and spend register records. It is held to the card policy record. The finance agent performs it. It writes the expense claim and account reconciliation records."
export const e9_6_3_4: Element = {
  id: "9.6.3.4", level: 4, parent: E9_6_3,
  pcf_id: 20933,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "what was bought on company cards" }, {
    holds: proposed([{ record: LedgerAccount }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    entries: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    balance: proposed({ none: "no computation yet gives what is owed on one card" }, TEMPLATE_DRAFT),
    proof: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a card statement is closed" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ExpenseClaim, type: "stored", place: "inside" },
    { record: AccountReconciliation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CardPolicyControl, source: E9_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
