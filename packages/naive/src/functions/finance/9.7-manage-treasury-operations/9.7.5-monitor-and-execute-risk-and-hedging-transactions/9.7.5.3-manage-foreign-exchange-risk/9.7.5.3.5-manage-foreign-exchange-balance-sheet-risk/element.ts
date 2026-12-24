import { E9_10_3, E9_7_5_3, E9_7_5_3_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CurrencyExposure, CurrencyExposureComputation, Exposure, ExposureComputation, FinanceAgent, HedgeCurrencyDecision } from "../../../../../shared/owed.ts";
import { ExchangeRate } from "../../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 19583, name: "Manage foreign exchange balance sheet risk"
// APQC PCF 8.0, element 19583, definition: "Overseeing the foreign exchange balance sheet with an eye towards potential risk. Risks include changes in conversion rates between the time the transaction occurred and when it is completed, or when transactions are made in a denomination other than that of the organization's base currency."
// Ours, printed from the slots below, name: "Watch the financial position in foreign-currency assets and debts on the balance sheet"
// Ours, printed from the slots below, definition: "Watch the financial position in foreign-currency assets and debts on the balance sheet, so that the business can pay what it owes, and is not surprised by a move in foreign-currency assets and debts on the balance sheet. How much is held or owed is stated by currency exposure, which process 9.10.3 computes and exposure, which task 9.7.5.3.5 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the exchange rate record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the whether to hedge a currency decision. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the currency exposure, exchange rate and financial instrument records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3_5: Element = {
  id: "9.7.5.3.5", level: 5, parent: E9_7_5_3,
  pcf_id: 19583,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: CurrencyExposure, words: "foreign-currency assets and debts on the balance sheet" }, {
    amount: proposed([{ computed: CurrencyExposureComputation, from: E9_10_3 }, { computed: ExposureComputation, from: E9_7_5_3_5 }], TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: HedgeCurrencyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CurrencyExposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
