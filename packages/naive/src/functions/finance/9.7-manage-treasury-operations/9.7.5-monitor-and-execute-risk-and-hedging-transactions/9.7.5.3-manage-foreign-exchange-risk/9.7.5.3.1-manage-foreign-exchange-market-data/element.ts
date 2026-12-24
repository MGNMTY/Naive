import { E9_7_5_3, E9_7_5_3_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, FinanceAgent } from "../../../../../shared/owed.ts";
import { ExchangeRate } from "../../../../../../records/types/exchange-rate.record.ts";

// APQC PCF 8.0, element 19579, name: "Manage foreign exchange market data"
// APQC PCF 8.0, element 19579, definition: "Handling and processing information about changes in foreign exchange rates."
// Ours, printed from the slots below, name: "Keep the information about market exchange rates that could move against the business"
// Ours, printed from the slots below, definition: "Keep the information about market exchange rates that could move against the business, so that anyone who may see it can rely on what is on record about market exchange rates that could move against the business. What it says is stated by the exchange rate record. Where it comes from is stated by the exchange rate record. What it is used for is stated by exposure, which task 9.7.5.3.2 computes. That it is right is shown by nothing, because no record holds a second source to check the rates with. Who may see and change it is stated by nothing, because no record says who may add an exchange rate. How long it is kept is stated by nothing, because an exchange rate is never changed once kept and no record sets an end. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exchange rate record. It is held to the hedging policy and decision rights records. The finance agent performs it. It computes exposure."
export const e9_7_5_3_1: Element = {
  id: "9.7.5.3.1", level: 5, parent: E9_7_5_3,
  pcf_id: 19579,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ExchangeRate, words: "market exchange rates that could move against the business" }, {
    holds: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    source: proposed({ record: ExchangeRate }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: ExposureComputation, from: E9_7_5_3_2 }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record holds a second source to check the rates with" }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may add an exchange rate" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "an exchange rate is never changed once kept and no record sets an end" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ExchangeRate, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
