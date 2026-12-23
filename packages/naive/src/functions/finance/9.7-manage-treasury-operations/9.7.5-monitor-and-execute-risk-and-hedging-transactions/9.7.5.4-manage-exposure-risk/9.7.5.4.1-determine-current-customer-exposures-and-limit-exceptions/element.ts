import { E9_2_3_4, E9_7_5_4, E9_7_5_4_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CreditDecision, Exposure, ExposureComputation, FinanceAgent, HedgingPolicyControl, ReceivablesComputation } from "../../../../../shared/owed.ts";
import { Forecast } from "../../../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../../../records/types/invoice.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 19584, name: "Determine current customer exposures and limit exceptions"
// APQC PCF 8.0, element 19584, definition: "Establishing ongoing risks that the customers face, and the exceptions to exceeded limits."
// Ours, printed from the slots below, name: "Make the assessment of each customer's debt against its credit limit"
// Ours, printed from the slots below, definition: "Make the assessment of each customer's debt against its credit limit, so that whether each customer's debt against its credit limit is good enough is known from evidence, and something is done about it. What is looked at is stated by receivables, which activity 9.2.3.4 computes. It is held against the policy record and the credit decision. The evidence is stated by receivables, which activity 9.2.3.4 computes and the invoice record. What was found is stated by exposure, which task 9.7.5.4.1 computes. Who judges is stated by the process record. What is done about it is stated by the credit decision. It starts when exposure crosses the hedging policy's line or a hedge matures. It reads the risk and forecast records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_1: Element = {
  id: "9.7.5.4.1", level: 5, parent: E9_7_5_4,
  pcf_id: 19584,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.35), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Exposure, words: "each customer's debt against its credit limit" }, {
    of: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { decision: CreditDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { record: Invoice }], TEMPLATE_DRAFT),
    found: proposed({ computed: ExposureComputation, from: E9_7_5_4_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HedgingPolicyControl, source: E9_7_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
