import { E9_7_5_4, E9_7_5_4_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, FinanceAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";

// APQC PCF 8.0, element 19586, name: "Manage customer collateral"
// APQC PCF 8.0, element 19586, definition: "Handling customer securities to recover loans that are not paid back."
// Ours, printed from the slots below, name: "Keep the agreement on what a customer pledges against its debt"
// Ours, printed from the slots below, definition: "Keep the agreement on what a customer pledges against its debt, so that each side knows what it promised about what a customer pledges against its debt, and can hold the other to it. Who is bound is stated by the financial instrument record. What each side must do is stated by the financial instrument record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the financial instrument record. Whether it is kept is seen from exposure, which task 9.7.5.4.3 computes. What follows when it is not kept is stated by nothing, because the record names what is pledged but not when it may be taken. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exposure and financial instrument records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_3: Element = {
  id: "9.7.5.4.3", level: 5, parent: E9_7_5_4,
  pcf_id: 19586,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: FinancialInstrument, words: "what a customer pledges against its debt" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    promises: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ExposureComputation, from: E9_7_5_4_3 }, TEMPLATE_DRAFT),
    broken: proposed({ none: "the record names what is pledged but not when it may be taken" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to recover loans that are not paid back", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
