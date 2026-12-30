import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9, E9_2, E9_2_1_3, E9_2_1_7, E9_2_3_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AccountStatusRequest, CreditAndCollectionReportDocument, CreditDecision, CreditReviewDue, CreditScore, CreditScoreComputation, FinanceAgent, ReceivablesComputation, Receivables } from "../../../shared/owed.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { owed } from "../../../../records/record-type.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { CreditReview } from "../../../../records/types/credit-review.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const CustomerTermsRequested = owed("customer-terms-requested", "trigger", "a request with no module yet", "a new customer asks for terms");

// APQC PCF 8.0, element 10742, name: "Process customer credit"
// APQC PCF 8.0, element 10742, definition: "Evaluating and processing requests for advances. Evaluate credit requests by customers requiring loans to buy products/services."
// Ours, printed from the slots below, name: "Make the decision about how much credit a customer gets"
// Ours, printed from the slots below, definition: "Make the decision about how much credit a customer gets, so that the choice about how much credit a customer gets is made once, by the one who may make it, for reasons that can be read later. The question is stated by the credit decision. What could be chosen is stated by the credit decision. The options are judged by the policy record. What is known about each option is stated by credit score, which activity 9.2.1.3 computes and receivables, which activity 9.2.3.4 computes. Who may decide is stated by the decision rights record. What follows from it is stated by an account status request that activity 9.2.1.7 raises and the invoice record. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the opportunity, party, customer, invoice, payment, interaction, journal entry, legal matter and receivables records. It is held to the policy and decision rights records. The finance agent performs it. It writes the decision record, policy, request and credit review records. It computes credit score. It compiles credit and collection report."
export const e9_2_1: Element = {
  id: "9.2.1", level: 3, parent: E9_2,
  pcf_id: 10742,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CustomerAccount, words: "how much credit a customer gets" }, {
    question: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CreditScoreComputation, from: E9_2_1_3 }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: AccountStatusRequest, raised_by: E9_2_1_7 }, { record: Invoice }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation },
    { record: CreditAndCollectionReportDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: CreditReview, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored","computed","compiled"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Party, place: "inside" },
    { record: Customer, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Receivables, place: "inside" },
  ], VIEW_AND_PROGRAM),
  controls: proposed([
    { ref: Policy, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_AND_PROGRAM),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CustomerTermsRequested },
    { kind: "schedule", ref: CreditReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
