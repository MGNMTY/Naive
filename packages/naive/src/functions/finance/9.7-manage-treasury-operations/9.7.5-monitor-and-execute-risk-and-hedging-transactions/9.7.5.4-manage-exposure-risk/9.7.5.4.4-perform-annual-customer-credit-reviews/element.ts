import { E9_2_1_3, E9_7_5_4, E9_7_5_4_4 } from "../../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CreditDecision, CreditReviewDue, CreditScoreComputation, Exposure, ExposureComputation, FinanceAgent } from "../../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { Invoice } from "../../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 19587, name: "Perform annual customer credit reviews"
// APQC PCF 8.0, element 19587, definition: "Conducting reviews to assess customer credit on a yearly basis. Introduce changes or make recommendations, if needed."
// Ours, printed from the slots below, name: "Make the assessment of each customer's credit over the past year"
// Ours, printed from the slots below, definition: "Make the assessment of each customer's credit over the past year, so that whether each customer's credit over the past year is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record. It is held against the policy record. The evidence is stated by credit score, which activity 9.2.1.3 computes, the invoice record and the payment record. What was found is stated by exposure, which task 9.7.5.4.4 computes. Who judges is stated by the process record. What is done about it is stated by the credit decision. It starts when a scheduled credit review falls due. It reads the exposure and risk records. It is held to the hedging policy record. The finance agent performs it. It computes exposure."
export const e9_7_5_4_4: Element = {
  id: "9.7.5.4.4", level: 5, parent: E9_7_5_4,
  pcf_id: 19587,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Exposure, words: "each customer's credit over the past year" }, {
    of: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CreditScoreComputation, from: E9_2_1_3 }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    found: proposed({ computed: ExposureComputation, from: E9_7_5_4_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exposure, type: "computed", place: "inside", by: ExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Exposure, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: CreditReviewDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
