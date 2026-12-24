import { E9_10_3, E9_7_5_3, E9_7_5_3_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CurrencyExposure, CurrencyExposureComputation, Exposure, ExposureComputation, FinanceAgent } from "../../../../../shared/owed.ts";
import { ExchangeRate } from "../../../../../../records/types/exchange-rate.record.ts";
import { Forecast } from "../../../../../../records/types/forecast.record.ts";

// APQC PCF 8.0, element 19580, name: "Determine foreign exchange exposure for all currencies"
// APQC PCF 8.0, element 19580, definition: "Establishing potential foreign exchange risks for all currencies."
// Ours, printed from the slots below, name: "Make the forecast of losses a change in exchange rates could bring"
// Ours, printed from the slots below, definition: "Make the forecast of losses a change in exchange rates could bring, so that the business prepares for the losses a change in exchange rates could bring it is likely to see, and learns how far off it was. What is expected is stated by exposure, which task 9.7.5.3.2 computes. The period it is for is stated by the forecast record. It is worked out from currency exposure, which process 9.10.3 computes, the exchange rate record and the forecast record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because the computed figure carries nothing on how sure it is. How far off it turned out is seen from nothing, because no computation yet compares the expected loss with what was lost. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the currency exposure, exchange rate and forecast records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3_2: Element = {
  id: "9.7.5.3.2", level: 5, parent: E9_7_5_3,
  pcf_id: 19580,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: CurrencyExposure, words: "losses a change in exchange rates could bring" }, {
    figure: proposed({ computed: ExposureComputation, from: E9_7_5_3_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ computed: CurrencyExposureComputation, from: E9_10_3 }, { record: ExchangeRate }, { record: Forecast }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the computed figure carries nothing on how sure it is" }, TEMPLATE_DRAFT),
    error: proposed({ none: "no computation yet compares the expected loss with what was lost" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CurrencyExposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
