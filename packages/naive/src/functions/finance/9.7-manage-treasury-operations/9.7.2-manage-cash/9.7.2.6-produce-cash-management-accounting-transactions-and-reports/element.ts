import { E9_3_2_8, E9_7_2, E9_7_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate, ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CashTimingDecision, FinanceAgent, MoneySummaryComputation, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10898, name: "Produce cash management accounting transactions and reports"
// APQC PCF 8.0, element 10898, definition: "Presenting reports on all cash-related activities. Collect and manage short-term investing activities. Prepare reports of all transactions done."
// Ours, printed from the slots below, name: "Post to the accounts for cash moved between banks and short investments"
// Ours, printed from the slots below, definition: "Post to the accounts for cash moved between banks and short investments, so that what came in and went out for cash moved between banks and short investments can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the payment record, the money account record and the financial instrument record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. Its other object is the report on cash held and moved in a period, so that its readers know how cash held and moved in a period stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the timing of payments decision. The period it covers is stated by money summary, which activity 9.7.2.1 computes. What it says is stated by money summary, which activity 9.7.2.1 computes and the journal entry record. Its figures come from the payment record, the money account record and the financial instrument record. When it is due is stated by nothing, because no record sets when the cash report is due. Who stands behind it is stated by the artifact record. It starts when the payment record is written, the money account record is written or the financial instrument record is written. It reads the payment, money account and financial instrument records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the journal entry record."
export const e9_7_2_6: Element = {
  id: "9.7.2.6", level: 4, parent: E9_7_2,
  pcf_id: 10898,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: JournalEntry, words: "cash moved between banks and short investments" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Payment }, { record: MoneyAccount }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ReportTemplate, { of: MoneySummary, words: "cash held and moved in a period" }, {
      readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
      decides: proposed({ decision: CashTimingDecision }, TEMPLATE_DRAFT),
      period: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
      content: proposed([{ computed: MoneySummaryComputation, from: E9_7_2_1 }, { record: JournalEntry }], TEMPLATE_DRAFT),
      source: proposed([{ record: Payment }, { record: MoneyAccount }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
      due: proposed({ none: "no record sets when the cash report is due" }, TEMPLATE_DRAFT),
      signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
