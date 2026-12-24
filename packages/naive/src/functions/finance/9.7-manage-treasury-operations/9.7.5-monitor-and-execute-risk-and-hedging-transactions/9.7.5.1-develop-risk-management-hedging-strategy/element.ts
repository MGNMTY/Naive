import { E9_10_3, E9_7_5, E9_7_5_2_2, E9_7_5_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CurrencyExposure, CurrencyExposureComputation, Exposure, ExposureComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 12974, name: "Develop risk management/hedging strategy"
// APQC PCF 8.0, element 12974, definition: "Taking an investment position to offset exposure to certain risks. This may include purchasing opposite of the organization's position in the marketplace, using derivatives transactions, or futures contracts."
// Ours, printed from the slots below, name: "Set the strategy for protecting the business when rates and currencies move"
// Ours, printed from the slots below, definition: "Set the strategy for protecting the business when rates and currencies move, so that the separate choices about protecting the business when rates and currencies move pull the same way. The goal it serves is stated by the policy record. What stands in the way is stated by the risk record. The approach chosen is stated by the policy record. What it chooses not to do is stated by nothing, because the policy record has no field for what it chooses not to do. Why it should work is stated by exposure, which task 9.7.5.2.2 computes, currency exposure, which process 9.10.3 computes and the forecast record. Whether it works is seen from exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. It is settled, and changed, only by the decision rights record. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the risk, exposure, currency exposure and forecast records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the policy record."
export const e9_7_5_1: Element = {
  id: "9.7.5.1", level: 4, parent: E9_7_5,
  pcf_id: 12974,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Exposure, words: "protecting the business when rates and currencies move" }, {
    end: proposed({ record: Policy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ record: Policy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the policy record has no field for what it chooses not to do" }, TEMPLATE_DRAFT),
    grounds: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: CurrencyExposureComputation, from: E9_10_3 }, { record: Forecast }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Exposure, place: "inside" },
    { record: CurrencyExposure, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to offset exposure to certain risks", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
