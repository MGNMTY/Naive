import { E9_7_5, E9_7_5_2_2, E9_7_5_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, FinanceAgent, HedgingPolicyControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11209, name: "Manage interest rate risk"
// APQC PCF 8.0, element 11209, definition: "Handling risks arising from changes in the interest rate."
// Ours, printed from the slots below, name: "Manage the financial position in loans and investments tied to interest rates"
// Ours, printed from the slots below, definition: "Manage the financial position in loans and investments tied to interest rates, so that the business can pay what it owes, and is not surprised by a move in loans and investments tied to interest rates. How much is held or owed is stated by exposure, which task 9.7.5.2.2 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the forecast record and the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by exposure, which task 9.7.5.2.3 computes and the financial instrument record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the financial instrument, forecast and risk records. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_2: Element = {
  id: "9.7.5.2", level: 4, parent: E9_7_5,
  pcf_id: 11209,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: Exposure, words: "loans and investments tied to interest rates" }, {
    amount: proposed({ computed: ExposureComputation, from: E9_7_5_2_2 }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed([{ record: Forecast }, { record: Risk }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: ExposureComputation, from: E9_7_5_2_3 }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Risk, place: "inside" },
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
