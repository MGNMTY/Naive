// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_2, E9_2_1, E9_2_1_3, E9_2_1_4, E9_2_1_7, E9_2_3_4 } from "./handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, ForecastTemplate, PolicyTemplate, ReportTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { DocumentCatalog } from "../../../records/types/document-catalog.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CreditScoreComputation = owed("credit-score", "computation", "a computation with no module yet");
const ReceivablesComputation = owed("receivables", "computation", "a computation with no module yet");
const CreditPolicyControl = owed("credit-policy", "control", "a rule the function views name, with no module yet", "credit policy");
const CollectionDecision = owed("collection", "decision", "a decision kind with no module yet", "collection");
const CreditDecision = owed("credit", "decision", "a decision kind with no module yet", "credit");
const CreditAndCollectionReportDocument = owed("credit-and-collection-report", "document-kind", "a document kind with no module yet", "credit and collection report");
const CreditScore = owed("credit-score", "record-type", "a derived record type with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Receivables = owed("receivables", "record-type", "a derived record type with no module yet");
const AccountStatusRequest = owed("account-status", "request", "a request kind with no module yet", "account status");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CreditReviewDue = owed("credit-review-due", "trigger", "a schedule with no module yet", "a scheduled credit review falls due");
const CustomerTermsRequested = owed("customer-terms-requested", "trigger", "a request with no module yet", "a new customer asks for terms");

// APQC PCF 8.0, element 10742, name: "Process customer credit"
// APQC PCF 8.0, element 10742, definition: "Evaluating and processing requests for advances. Evaluate credit requests by customers requiring loans to buy products/services."
// Ours, printed from the slots below, name: "Make the decision about how much credit a customer gets"
// Ours, printed from the slots below, definition: "Make the decision about how much credit a customer gets, so that the choice about how much credit a customer gets is made once, by the one who may make it, for reasons that can be read later. The question is stated by the credit decision. What could be chosen is stated by the credit decision. The options are judged by the policy record. What is known about each option is stated by credit score, which activity 9.2.1.3 computes and receivables, which activity 9.2.3.4 computes. Who may decide is stated by the decision rights record. What follows from it is stated by an account status request that activity 9.2.1.7 raises and the invoice record. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the opportunity, invoice, payment, receivables and customer account records. It is held to the credit policy and decision rights records. The finance agent performs it. It writes the policy record. It records the credit decision. It raises an account status request. It computes credit score. It compiles credit and collection report."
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
    { record: CreditDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation },
    { record: CreditAndCollectionReportDocument, type: "compiled", place: "inside" },
    { record: AccountStatusRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CreditPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CustomerTermsRequested },
    { kind: "schedule", ref: CreditReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10789, name: "Establish credit policies"
// APQC PCF 8.0, element 10789, definition: "Creating guidelines for providing advances. Set up credit standards, credit terms, and collection policies."
// Ours, printed from the slots below, name: "Write the policy on letting customers pay later"
// Ours, printed from the slots below, definition: "Write the policy on letting customers pay later, so that every case of letting customers pay later is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from receivables, which activity 9.2.3.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the receivables record. It is held to the credit policy and decision rights records. The finance agent performs it. It writes the policy record."
export const e9_2_1_1: Element = {
  id: "9.2.1.1", level: 4, parent: E9_2_1,
  pcf_id: 10789,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: CustomerAccount, words: "letting customers pay later" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Receivables, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10790, name: "Analyze/Approve new account applications"
// APQC PCF 8.0, element 10790, definition: "Checking and accepting new requests based on eligibility criteria. Analyze the status of applicants and requirements to be met for a new account."
// Ours, printed from the slots below, name: "Make the decision about credit for a new customer who asks for it"
// Ours, printed from the slots below, definition: "Make the decision about credit for a new customer who asks for it, so that the choice about credit for a new customer who asks for it is made once, by the one who may make it, for reasons that can be read later. The question is stated by the credit decision and the opportunity record. What could be chosen is stated by the credit decision. The options are judged by the policy record. What is known about each option is stated by credit score, which activity 9.2.1.3 computes and the opportunity record. Who may decide is stated by the decision rights record. What follows from it is stated by the invoice record. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the opportunity, customer account and credit score records. It is held to the credit policy and decision rights records. The finance agent performs it. It records the credit decision."
export const e9_2_1_2: Element = {
  id: "9.2.1.2", level: 4, parent: E9_2_1,
  pcf_id: 10790,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Opportunity, words: "credit for a new customer who asks for it" }, {
    question: proposed([{ decision: CreditDecision }, { record: Opportunity }], TEMPLATE_DRAFT),
    options: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: CreditScoreComputation, from: E9_2_1_3 }, { record: Opportunity }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Invoice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CreditDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: CreditScore, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CreditPolicyControl, source: E9_2_1 },
    { ref: DecisionRights, source: E9_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14187, name: "Analyze credit scoring history"
// APQC PCF 8.0, element 14187, definition: "Reviewing past credit scores to determine the if a line of credit will be extended to potential customers. This could also include extending additional credit to existing accounts."
// Ours, printed from the slots below, name: "Make the assessment of a customer's record of paying on time"
// Ours, printed from the slots below, definition: "Make the assessment of a customer's record of paying on time, so that whether a customer's record of paying on time is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record. It is held against the invoice record. The evidence is stated by the invoice record and the payment record. What was found is stated by credit score, which activity 9.2.1.3 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the credit decision. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the invoice, payment and customer account records. It is held to the credit policy and decision rights records. The finance agent performs it. It computes credit score."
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
  outputs: proposed([{ record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14188, name: "Forecast credit scoring requirement"
// APQC PCF 8.0, element 14188, definition: "Planning credit score requirements based on established credit policies."
// Ours, printed from the slots below, name: "Prepare the forecast of demand for credit"
// Ours, printed from the slots below, definition: "Prepare the forecast of demand for credit, so that the business prepares for the demand for credit it is likely to see, and learns how far off it was. What is expected is stated by credit score, which activity 9.2.1.4 computes. The period it is for is stated by the opportunity record. It is worked out from the opportunity record and receivables, which activity 9.2.3.4 computes. What it takes for granted is stated by nothing, because no record says what the credit forecast takes for granted. The certainty is stated by nothing, because no record says how sure the credit forecast is. How far off it turned out is seen from nothing, because no record sets the credit forecast beside the credit later given. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the opportunity, receivables and customer account records. It is held to the credit policy record. The finance agent performs it. It computes credit score."
export const e9_2_1_4: Element = {
  id: "9.2.1.4", level: 4, parent: E9_2_1,
  pcf_id: 14188,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Opportunity, words: "demand for credit" }, {
    figure: proposed({ computed: CreditScoreComputation, from: E9_2_1_4 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { computed: ReceivablesComputation, from: E9_2_3_4 }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what the credit forecast takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the credit forecast is" }, TEMPLATE_DRAFT),
    error: proposed({ none: "no record sets the credit forecast beside the credit later given" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CreditPolicyControl, source: E9_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10791, name: "Review existing accounts"
// APQC PCF 8.0, element 10791, definition: "Evaluating existing account holders and their past performance. Regularly review existing accounts to get the required information about the status at present."
// Ours, printed from the slots below, name: "Review the decision about credit an existing customer already has"
// Ours, printed from the slots below, definition: "Review the decision about credit an existing customer already has, so that the choice about credit an existing customer already has is made once, by the one who may make it, for reasons that can be read later. The question is stated by the credit decision. What could be chosen is stated by the credit decision. The options are judged by the policy record. What is known about each option is stated by receivables, which activity 9.2.3.4 computes, credit score, which activity 9.2.1.3 computes and the payment record. Who may decide is stated by the decision rights record. What follows from it is stated by an account status request that activity 9.2.1.7 raises. It starts when the credit score record is written. It reads the receivables, credit score, payment and customer account records. It is held to the credit policy and decision rights records. The finance agent performs it. It records the credit decision."
export const e9_2_1_5: Element = {
  id: "9.2.1.5", level: 4, parent: E9_2_1,
  pcf_id: 10791,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DecisionTemplate, { of: CustomerAccount, words: "credit an existing customer already has" }, {
    question: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CreditDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { computed: CreditScoreComputation, from: E9_2_1_3 }, { record: Payment }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CreditDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: CreditScore, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CreditPolicyControl, source: E9_2_1 },
    { ref: DecisionRights, source: E9_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to get the required information about the status at present", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10792, name: "Produce credit/collection reports"
// APQC PCF 8.0, element 10792, definition: "Preparing account payable reports about payments to be made according to accounting rules and principles, and providing the reports to management."
// Ours, printed from the slots below, name: "Prepare the report on credit given and money still to collect"
// Ours, printed from the slots below, definition: "Prepare the report on credit given and money still to collect, so that its readers know how credit given and money still to collect stands, and can trust the figures without asking again. Who reads it is stated by the document catalog record. What they decide with it is stated by the document catalog record, the credit decision and the collection decision. The period it covers is stated by the credit and collection report record. What it says is stated by the credit and collection report record. Its figures come from receivables, which activity 9.2.3.4 computes, credit score, which activity 9.2.1.3 computes and the credit decision. When it is due is stated by nothing, because no record says when the credit and collection report is due. Who stands behind it is stated by the element owners record. It starts when the credit score record is written or the credit decision is taken. It reads the receivables, credit score and credit records. It is held to the credit policy and decision rights records. The finance agent performs it. It compiles credit and collection report."
export const e9_2_1_6: Element = {
  id: "9.2.1.6", level: 4, parent: E9_2_1,
  pcf_id: 10792,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Receivables, words: "credit given and money still to collect" }, {
    readers: proposed({ record: DocumentCatalog }, TEMPLATE_DRAFT),
    decides: proposed([{ record: DocumentCatalog }, { decision: CreditDecision }, { decision: CollectionDecision }], TEMPLATE_DRAFT),
    period: proposed({ record: CreditAndCollectionReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: CreditAndCollectionReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { computed: CreditScoreComputation, from: E9_2_1_3 }, { decision: CreditDecision }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when the credit and collection report is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CreditAndCollectionReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: CreditScore, place: "inside" },
    { record: CreditDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10793, name: "Reinstate or suspend accounts based on credit policies"
// APQC PCF 8.0, element 10793, definition: "Closing or restarting accounts according to changes made in credit policies."
// Ours, printed from the slots below, name: "Raise each request for a customer's credit account to be suspended or opened again"
// Ours, printed from the slots below, definition: "Raise each request for a customer's credit account to be suspended or opened again, so that whoever asks for a customer's credit account to be suspended or opened again gets a fair answer in time. Who asks is stated by an account status request that activity 9.2.1.7 raises. What is asked is stated by an account status request that activity 9.2.1.7 raises. What entitles them to it is stated by the credit decision and the policy record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the customer account record. It starts when the credit decision is taken. It reads the credit, receivables and customer account records. It is held to the credit policy record. The finance agent performs it. It raises an account status request."
export const e9_2_1_7: Element = {
  id: "9.2.1.7", level: 4, parent: E9_2_1,
  pcf_id: 10793,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: CustomerAccount, words: "a customer's credit account to be suspended or opened again" }, {
    asker: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
    entitled: proposed([{ decision: CreditDecision }, { record: Policy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AccountStatusRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CreditDecision, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CreditPolicyControl, source: E9_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
