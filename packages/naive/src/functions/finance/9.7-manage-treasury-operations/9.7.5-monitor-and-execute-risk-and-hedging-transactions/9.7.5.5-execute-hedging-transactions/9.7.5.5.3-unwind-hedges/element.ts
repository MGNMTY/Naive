import { E9_7_5_2_2, E9_7_5_3_2, E9_7_5_5 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, Founder, HedgingPolicyControl } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { JournalEntry } from "../../../../../../records/types/journal-entry.record.ts";

// APQC PCF 8.0, element 19590, name: "Unwind hedges"
// APQC PCF 8.0, element 19590, definition: "Closing out a position or cashing in derivatives early."
// Ours, printed from the slots below, name: "Settle each transaction for ending a protecting deal early"
// Ours, printed from the slots below, definition: "Settle each transaction for ending a protecting deal early, so that the money for ending a protecting deal early moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the financial instrument record. How much is stated by the financial instrument record. What entitles it is stated by exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. When it is due, and when it moved, is stated by the financial instrument record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the exposure record is written. It reads the financial instrument and exposure records. It is held to the hedging policy and decision rights records. The founder performs it. It writes the financial instrument record."
export const e9_7_5_5_3: Element = {
  id: "9.7.5.5.3", level: 5, parent: E9_7_5_5,
  pcf_id: 19590,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: FinancialInstrument, words: "ending a protecting deal early" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    amount: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Exposure, place: "inside" },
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
