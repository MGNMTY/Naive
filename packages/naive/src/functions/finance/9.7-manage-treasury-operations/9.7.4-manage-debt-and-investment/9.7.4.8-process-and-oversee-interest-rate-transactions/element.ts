import { E9_3_2_8, E9_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MarketRate } from "../../../../../records/types/market-rate.record.ts";

// APQC PCF 8.0, element 14210, name: "Process and oversee interest rate transactions"
// APQC PCF 8.0, element 14210, definition: "Supervising the interest paid or received by the organization. Arrange and supervise interest rate swap transactions to manage exposure to fluctuations in interest rates. Or attain a marginally lower rate of interest than could be gained through a swap."
// Ours, printed from the slots below, name: "Post to the accounts for interest the business pays and earns"
// Ours, printed from the slots below, definition: "Post to the accounts for interest the business pays and earns, so that what came in and went out for interest the business pays and earns can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the financial instrument record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the financial instrument record is written. It reads the financial instrument record. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It writes the journal entry and market rate records."
export const e9_7_4_8: Element = {
  id: "9.7.4.8", level: 4, parent: E9_7_4,
  pcf_id: 14210,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FinancialInstrument, words: "interest the business pays and earns" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: MarketRate, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FinancialInstrument, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage exposure to fluctuations in interest rates", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
