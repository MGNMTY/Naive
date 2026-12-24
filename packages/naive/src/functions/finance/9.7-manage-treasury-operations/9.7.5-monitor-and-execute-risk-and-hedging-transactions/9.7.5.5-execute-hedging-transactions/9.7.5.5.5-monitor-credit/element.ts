import { E9_7_5_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../../shared/owed.ts";
import { FinancialInstrument } from "../../../../../../records/types/financial-instrument.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11215, name: "Monitor credit"
// APQC PCF 8.0, element 11215, definition: "Revising credit reports periodically for accurateness and changes that could be suggestive of duplicitous activity."
// Ours, printed from the slots below, name: "Watch each risk to being paid by the other side of a protecting deal"
// Ours, printed from the slots below, definition: "Watch each risk to being paid by the other side of a protecting deal, so that what could harm being paid by the other side of a protecting deal is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record and the financial instrument record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and the financial instrument record. What is done about it is stated by the financial instrument record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the exposure record is written. It reads the financial instrument and risk records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the financial instrument record."
export const e9_7_5_5_5: Element = {
  id: "9.7.5.5.5", level: 5, parent: E9_7_5_5,
  pcf_id: 11215,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: FinancialInstrument, words: "being paid by the other side of a protecting deal" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    answer: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
