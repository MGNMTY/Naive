import { E9_10_3, E9_7_5, E9_7_5_3_2, E9_7_5_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CurrencyExposure, CurrencyExposureComputation, Exposure, ExposureComputation, FinanceAgent, HedgingPolicyControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 11210, name: "Manage foreign exchange risk"
// APQC PCF 8.0, element 11210, definition: "Taking care of foreign-exchange risks."
// Ours, printed from the slots below, name: "Manage the financial position in money due in foreign currencies"
// Ours, printed from the slots below, definition: "Manage the financial position in money due in foreign currencies, so that the business can pay what it owes, and is not surprised by a move in money due in foreign currencies. How much is held or owed is stated by exposure, which task 9.7.5.3.2 computes and currency exposure, which process 9.10.3 computes. When it falls due is stated by the financial instrument record and the forecast record. With whom is stated by the financial instrument record. What could change its worth is stated by the exchange rate record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by exposure, which task 9.7.5.3.3 computes and the financial instrument record. It starts when the policy record is written. It reads the journal entry, ledger account, exchange rate, financial instrument, forecast and policy records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3: Element = {
  id: "9.7.5.3", level: 4, parent: E9_7_5,
  pcf_id: 11210,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: CurrencyExposure, words: "money due in foreign currencies" }, {
    amount: proposed([{ computed: ExposureComputation, from: E9_7_5_3_2 }, { computed: CurrencyExposureComputation, from: E9_10_3 }], TEMPLATE_DRAFT),
    date: proposed([{ record: FinancialInstrument }, { record: Forecast }], TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: ExposureComputation, from: E9_7_5_3_3 }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5 },
    { ref: DecisionRights, source: E9_7_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
