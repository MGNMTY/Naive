import { E9_2_1, E9_2_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CreditDecision, CreditScore, CreditScoreComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { CreditReview } from "../../../../../records/types/credit-review.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 14187, name: "Analyze credit scoring history"
// APQC PCF 8.0, element 14187, definition: "Reviewing past credit scores to determine the if a line of credit will be extended to potential customers. This could also include extending additional credit to existing accounts."
// Ours, printed from the slots below, name: "Make the assessment of a customer's record of paying on time"
// Ours, printed from the slots below, definition: "Make the assessment of a customer's record of paying on time, so that whether a customer's record of paying on time is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record. It is held against the invoice record. The evidence is stated by the invoice record and the payment record. What was found is stated by credit score, which activity 9.2.1.3 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the credit decision. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the invoice, payment and journal entry records. It is held to the policy and decision rights records. The finance agent performs it. It writes the credit review record. It computes credit score."
export const e9_2_1_3: Element = {
  id: "9.2.1.3", level: 4, parent: E9_2_1,
  pcf_id: 14187,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Payment, words: "a customer's record of paying on time" }, {
    of: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    against: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    found: proposed({ computed: CreditScoreComputation, from: E9_2_1_3 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation },
    { record: CreditReview, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
