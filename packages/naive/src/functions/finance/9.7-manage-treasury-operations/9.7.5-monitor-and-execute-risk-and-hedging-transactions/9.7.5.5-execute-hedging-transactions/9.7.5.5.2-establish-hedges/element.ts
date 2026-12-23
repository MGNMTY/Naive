import { E9_7_5_2_2, E9_7_5_2_3, E9_7_5_3_2, E9_7_5_3_3, E9_7_5_5 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, Founder, HedgingPolicyControl } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 19589, name: "Establish hedges"
// APQC PCF 8.0, element 19589, definition: "Determining which hedge options to execute."
// Ours, printed from the slots below, name: "Make the decision about which protecting deals to take out"
// Ours, printed from the slots below, definition: "Make the decision about which protecting deals to take out, so that the choice about which protecting deals to take out is made once, by the one who may make it, for reasons that can be read later. The question is stated by exposure, which task 9.7.5.2.3 computes and exposure, which task 9.7.5.3.3 computes. What could be chosen is stated by nothing, because no record keeps the deals that were not chosen. The options are judged by the policy record. What is known about each option is stated by the exchange rate record, exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the financial instrument record. It starts when the exposure record is written. It reads the exposure and exchange rate records. It is held to the hedging policy and decision rights records. The founder performs it. It writes the financial instrument record."
export const e9_7_5_5_2: Element = {
  id: "9.7.5.5.2", level: 5, parent: E9_7_5_5,
  pcf_id: 19589,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: FinancialInstrument, words: "which protecting deals to take out" }, {
    question: proposed([{ computed: ExposureComputation, from: E9_7_5_2_3 }, { computed: ExposureComputation, from: E9_7_5_3_3 }], TEMPLATE_DRAFT),
    options: proposed({ none: "no record keeps the deals that were not chosen" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ExchangeRate }, { computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: ExchangeRate, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5_5 },
    { ref: DecisionRights, source: E9_7_5_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
