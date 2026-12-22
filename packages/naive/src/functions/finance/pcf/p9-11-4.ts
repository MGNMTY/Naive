// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_3_2, E9_3_2_8, E9_3_4, E9_10_3, E9_10_4, E9_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { LedgerAccountTemplate } from "../../metamodel/head-nouns.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ForeignCurrencyTradeAmountRecorded = owed("foreign-currency-trade-amount-recorded", "trigger", "an event with no module yet", "a trade amount is in another currency");

// APQC PCF 8.0, element 19593, name: "Perform currency conversion"
// APQC PCF 8.0, element 19593, definition: "Identifying current exchange rates between two currencies and converting the foreign currency to that of the local monetary unit. I.E., yen to US dollar."
// Ours, printed from the slots below, name: "Post to the accounts for trade sums changed into the business's own currency"
// Ours, printed from the slots below, definition: "Post to the accounts for trade sums changed into the business's own currency, so that what came in and went out for trade sums changed into the business's own currency can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the exchange rate record, the invoice record and the payment record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when a trade amount is in another currency. It reads the exchange rate, money account, payment and invoice records. The finance agent performs it. It writes the journal entry record."
export const e9_11_4: Element = {
  id: "9.11.4", level: 3, parent: E9_11,
  pcf_id: 19593,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: ExchangeRate, words: "trade sums changed into the business's own currency" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: ExchangeRate }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ExchangeRate, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Invoice, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ForeignCurrencyTradeAmountRecorded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_10_3,"kind":"input"},{"to":E9_10_4,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
