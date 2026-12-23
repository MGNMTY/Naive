import { E9_7_5_2_2, E9_7_5_3_2, E9_7_5_5 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, FinanceAgent, HedgingPolicyControl } from "../../../../../shared/owed.ts";
import { ExchangeRate } from "../../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 11213, name: "Evaluate and refine hedging positions"
// APQC PCF 8.0, element 11213, definition: "Examining options in the market for hedging investments. Select an option."
// Ours, printed from the slots below, name: "Review the performance of each protecting deal"
// Ours, printed from the slots below, definition: "Review the performance of each protecting deal, so that where each protecting deal falls short is seen while there is still time to act. What was expected is stated by the policy record and the financial instrument record. What happened is stated by the financial instrument record and the exchange rate record. How far apart the two are is exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. Why they differ is stated by the exchange rate record. What is done about it is stated by the financial instrument record. It starts when the exposure record is written. It reads the financial instrument, exposure and exchange rate records. It is held to the hedging policy record. The finance agent performs it. It writes the financial instrument record."
export const e9_7_5_5_4: Element = {
  id: "9.7.5.5.4", level: 5, parent: E9_7_5_5,
  pcf_id: 11213,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: FinancialInstrument, words: "each protecting deal" }, {
    expected: proposed([{ record: Policy }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    happened: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    gap: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    causes: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Exposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
