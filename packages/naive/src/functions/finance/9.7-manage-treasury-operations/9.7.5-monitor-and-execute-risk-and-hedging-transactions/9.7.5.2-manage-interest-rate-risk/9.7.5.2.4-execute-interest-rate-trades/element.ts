import { E9_7_5_2, E9_7_5_2_3 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, Founder, HedgingPolicyControl } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { JournalEntry } from "../../../../../../records/types/journal-entry.record.ts";

// APQC PCF 8.0, element 19578, name: "Execute interest rate trades"
// APQC PCF 8.0, element 19578, definition: "Performing trading on interest rates."
// Ours, printed from the slots below, name: "Make each transaction for a deal that fixes or swaps an interest rate"
// Ours, printed from the slots below, definition: "Make each transaction for a deal that fixes or swaps an interest rate, so that the money for a deal that fixes or swaps an interest rate moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the financial instrument record. How much is stated by the financial instrument record. What entitles it is stated by exposure, which task 9.7.5.2.3 computes. When it is due, and when it moved, is stated by the financial instrument record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the exposure record is written. It reads the exposure and financial instrument records. It is held to the hedging policy and decision rights records. The founder performs it."
export const e9_7_5_2_4: Element = {
  id: "9.7.5.2.4", level: 5, parent: E9_7_5_2,
  pcf_id: 19578,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.39), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: FinancialInstrument, words: "a deal that fixes or swaps an interest rate" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    amount: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    reason: proposed({ computed: ExposureComputation, from: E9_7_5_2_3 }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("A trade makes a hedge, which the design gives to Execute hedging transactions. The parent activity only works out exposure."),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HedgingPolicyControl, source: E9_7_5_2 },
    { ref: DecisionRights, source: E9_7_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
