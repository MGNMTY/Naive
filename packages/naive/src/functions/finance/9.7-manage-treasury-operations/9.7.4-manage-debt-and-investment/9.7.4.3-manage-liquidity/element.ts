import { E9_7_2_1, E9_7_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CashTimingDecision, DebtAndInvestmentReportDocument, FinanceAgent, InvestmentPolicyControl, MoneySummaryComputation } from "../../../../shared/owed.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10909, name: "Manage liquidity"
// APQC PCF 8.0, element 10909, definition: "Managing and maintaining enough liquidity in form of cash and cash equivalents in the business to meet urgent and timely requirements"
// Ours, printed from the slots below, name: "Watch the financial position in cash kept ready for a sudden need"
// Ours, printed from the slots below, definition: "Watch the financial position in cash kept ready for a sudden need, so that the business can pay what it owes, and is not surprised by a move in cash kept ready for a sudden need. How much is held or owed is stated by money summary, which activity 9.7.2.1 computes. When it falls due is stated by the forecast record. With whom is stated by the money account record. What could change its worth is stated by the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the timing of payments decision. It starts when the policy record is written. It reads the money summary, forecast, financial instrument, journal entry and policy records. It is held to the investment policy record. The finance agent performs it. It compiles debt and investment report."
export const e9_7_4_3: Element = {
  id: "9.7.4.3", level: 4, parent: E9_7_4,
  pcf_id: 10909,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: MoneySummary, words: "cash kept ready for a sudden need" }, {
    amount: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
    date: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    with: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    moves: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: CashTimingDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InvestmentPolicyControl, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet urgent", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
