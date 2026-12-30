import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E9, E9_3_4, E9_7 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, InHouseAccountStatementDocument, PeriodEnded, TreasuryPolicyControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { PaymentApplication } from "../../../../records/types/payment-application.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";

const SecondLegalEntityAdded = owed("second-legal-entity-added", "trigger", "an event with no module yet", "a second legal entity is added");

// APQC PCF 8.0, element 10760, name: "Manage in-house bank accounts"
// APQC PCF 8.0, element 10760, definition: "Managing financial services provided by an in-house bank structure in the corporation that is operating like a commercial bank."
// Ours, printed from the slots below, name: "Run the accounts for money that companies in the group keep with the parent company"
// Ours, printed from the slots below, definition: "Run the accounts for money that companies in the group keep with the parent company, so that what came in and went out for money that companies in the group keep with the parent company can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record and the money account record. What is posted to it is stated by the payment record and the journal entry record. What it stands at is the in-house account statement record. It is agreed with the journal entry record. When it is closed is stated by nothing, because no record says when these accounts are closed for a period. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when a second legal entity is added or a period ends. It reads the money account, ledger account, payment, journal entry and contract records. It is held to the treasury policy record. The finance agent performs it. It writes the money account, payment, journal entry and payment application records. It compiles in-house account statement."
export const e9_7_3: Element = {
  id: "9.7.3", level: 3, parent: E9_7,
  pcf_id: 10760,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "money that companies in the group keep with the parent company" }, {
    holds: proposed([{ record: LedgerAccount }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    entries: proposed([{ record: Payment }, { record: JournalEntry }], TEMPLATE_DRAFT),
    balance: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    proof: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when these accounts are closed for a period" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: InHouseAccountStatementDocument, type: "compiled", place: "inside" },
    { record: PaymentApplication, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Contract, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SecondLegalEntityAdded },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
