import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E9, E9_10, E9_10_3, E9_3_4 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { FinancialPosition } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_1_2, E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { CurrencyExposure, CurrencyExposureComputation, FinanceAgent, HedgeCurrencyDecision, HedgingPolicyControl, PeriodEnded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";

const ExchangeRateLineCrossed = owed("exchange-rate-line-crossed", "trigger", "an event with no module yet", "an exchange rate moves past a line");

// APQC PCF 8.0, element 10769, name: "Monitor currency exposure/hedge currency"
// APQC PCF 8.0, element 10769, definition: "Assessing exposure to potential financial losses as a result of changes in the value of currencies. Forecast the impact of movements in foreign currency values. Enter into financial transactions designed to offset or limit potential exposure to loss."
// Ours, printed from the slots below, name: "Watch the financial position in sales, bills and cash in other currencies"
// Ours, printed from the slots below, definition: "Watch the financial position in sales, bills and cash in other currencies, so that the business can pay what it owes, and is not surprised by a move in sales, bills and cash in other currencies. How much is held or owed is stated by currency exposure, which process 9.10.3 computes. When it falls due is stated by the invoice record and the forecast record. With whom is stated by the invoice record. What could change its worth is stated by the exchange rate record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the whether to hedge a currency decision. It starts when an exchange rate moves past a line or a period ends. It reads the exchange rate, invoice, payment, ledger account, journal entry, forecast, financial instrument and policy records. It is held to the hedging policy record. The finance agent performs it. It writes the decision record record. It computes currency exposure."
export const e9_10_3: Element = {
  id: "9.10.3", level: 3, parent: E9_10,
  pcf_id: 10769,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: CurrencyExposure, words: "sales, bills and cash in other currencies" }, {
    amount: proposed({ computed: CurrencyExposureComputation, from: E9_10_3 }, TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Forecast }], TEMPLATE_DRAFT),
    with: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    moves: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: HedgeCurrencyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CurrencyExposure, type: "computed", place: "inside", by: CurrencyExposureComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ExchangeRate, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ExchangeRateLineCrossed },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to offset or limit potential exposure to loss", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
