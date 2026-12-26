import { E9_7_5, E9_7_5_2_2, E9_7_5_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CurrencyExposure, Exposure, ExposureComputation, Founder, HedgingPolicyControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { HedgeDesignation } from "../../../../../records/types/hedge-designation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 20137, name: "Execute hedging transactions"
// APQC PCF 8.0, element 20137, definition: "Implementing hedging strategy in attempt to alleviate risk. This will include all options, depravities, and futures contracts agreed upon in Develop risk management/hedging strategy [12974]."
// Ours, printed from the slots below, name: "Manage the portfolio of deals that protect against moving rates and currencies"
// Ours, printed from the slots below, definition: "Manage the portfolio of deals that protect against moving rates and currencies, so that money and time go to the deals that protect against moving rates and currencies that serve the business best, and stop going to the rest. What is in it is stated by the financial instrument record. Each is judged by exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. How much each one gets is stated by the financial instrument record. How the whole is balanced is stated by the policy record. What leaves it, and why, is stated by the financial instrument record. Who decides is stated by the decision rights record. It starts when the exposure record is written. It reads the exposure, currency exposure, exchange rate, financial instrument, forecast and risk records. It is held to the hedging policy and decision rights records. The founder performs it. It writes the financial instrument and hedge designation records."
export const e9_7_5_5: Element = {
  id: "9.7.5.5", level: 4, parent: E9_7_5,
  pcf_id: 20137,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.4), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: FinancialInstrument, words: "deals that protect against moving rates and currencies" }, {
    members: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    judged_by: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    share: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    balance: proposed({ record: Policy }, TEMPLATE_DRAFT),
    dropped: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: HedgeDesignation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5 },
    { ref: DecisionRights, source: E9_7_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
