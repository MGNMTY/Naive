import { E9_10_3, E9_7_5_2_2, E9_7_5_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CurrencyExposure, CurrencyExposureComputation, Exposure, ExposureComputation, FinanceAgent } from "../../../../../shared/owed.ts";
import { ExchangeRate } from "../../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 19588, name: "Measure physical positions"
// APQC PCF 8.0, element 19588, definition: "Evaluating investments made in some market to offset the risks of investing in a contrary or opposing market."
// Ours, printed from the slots below, name: "Measure the financial position in the real sales, purchases and debts that need protecting"
// Ours, printed from the slots below, definition: "Measure the financial position in the real sales, purchases and debts that need protecting, so that the business can pay what it owes, and is not surprised by a move in the real sales, purchases and debts that need protecting. How much is held or owed is stated by exposure, which task 9.7.5.2.2 computes and currency exposure, which process 9.10.3 computes. When it falls due is stated by the forecast record. With whom is stated by nothing, because the figures are added up and do not name the other side. What could change its worth is stated by the exchange rate record and the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the financial instrument record. It starts when the exposure record is written. It reads the exposure, currency exposure and forecast records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the financial instrument record."
export const e9_7_5_5_1: Element = {
  id: "9.7.5.5.1", level: 5, parent: E9_7_5_5,
  pcf_id: 19588,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.28), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: Exposure, words: "the real sales, purchases and debts that need protecting" }, {
    amount: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: CurrencyExposureComputation, from: E9_10_3 }], TEMPLATE_DRAFT),
    date: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    with: proposed({ none: "the figures are added up and do not name the other side" }, TEMPLATE_DRAFT),
    moves: proposed([{ record: ExchangeRate }, { record: Forecast }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
