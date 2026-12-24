import { E9_7_5_2, E9_7_5_2_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, FinanceAgent } from "../../../../../shared/owed.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";

// APQC PCF 8.0, element 19575, name: "Manage interest rate market data"
// APQC PCF 8.0, element 19575, definition: "Collecting and storing data that pertains to interest rate markets."
// Ours, printed from the slots below, name: "Keep the information about interest rates in the market"
// Ours, printed from the slots below, definition: "Keep the information about interest rates in the market, so that anyone who may see it can rely on what is on record about interest rates in the market. What it says is stated by nothing, because no record holds a market interest rate yet. Where it comes from is stated by nothing, because the design names no source for market interest rates. What it is used for is stated by exposure, which task 9.7.5.2.2 computes. That it is right is shown by nothing, because no record holds a second source to check the rates with. Who may see and change it is stated by nothing, because no record says who may change a market interest rate. How long it is kept is stated by nothing, because no record says how long a market interest rate is kept. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the financial instrument record. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_2_1: Element = {
  id: "9.7.5.2.1", level: 5, parent: E9_7_5_2,
  pcf_id: 19575,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Exposure, words: "interest rates in the market" }, {
    holds: proposed({ none: "no record holds a market interest rate yet" }, TEMPLATE_DRAFT),
    source: proposed({ none: "the design names no source for market interest rates" }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: ExposureComputation, from: E9_7_5_2_2 }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record holds a second source to check the rates with" }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may change a market interest rate" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a market interest rate is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FinancialInstrument, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
