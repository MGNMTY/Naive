import { E9_2_3_4, E9_7_5_4, E9_7_5_4_1, E9_7_5_4_2 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CreditDecision, Exposure, ExposureComputation, FinanceAgent, HedgingPolicyControl, ReceivablesComputation } from "../../../../../shared/owed.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 19585, name: "Resolve customer exposure limit violations"
// APQC PCF 8.0, element 19585, definition: "Settling cases that involve violations of customer exposure limit."
// Ours, printed from the slots below, name: "Resolve each issue with a customer who owes more than its credit limit"
// Ours, printed from the slots below, definition: "Resolve each issue with a customer who owes more than its credit limit, so that what has gone wrong with a customer who owes more than its credit limit is put right, and does not come back. What went wrong is stated by exposure, which task 9.7.5.4.1 computes. Whom it harms, and how badly, is stated by exposure, which task 9.7.5.4.1 computes and receivables, which activity 9.2.3.4 computes. Why it happened is stated by nothing, because no record says why a customer went over its limit. What puts it right is stated by the credit decision. Who answers for it is stated by the process record. That it is over is shown by exposure, which task 9.7.5.4.2 computes. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the exposure and risk records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_2: Element = {
  id: "9.7.5.4.2", level: 5, parent: E9_7_5_4,
  pcf_id: 19585,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Exposure, words: "a customer who owes more than its credit limit" }, {
    what: proposed({ computed: ExposureComputation, from: E9_7_5_4_1 }, TEMPLATE_DRAFT),
    harmed: proposed([{ computed: ExposureComputation, from: E9_7_5_4_1 }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    cause: proposed({ none: "no record says why a customer went over its limit" }, TEMPLATE_DRAFT),
    fix: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: ExposureComputation, from: E9_7_5_4_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
