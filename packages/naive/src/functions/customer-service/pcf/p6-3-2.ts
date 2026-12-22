// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_3, E6_3_2, E6_3_2_3, E6_3_2_3_2, E6_3_2_3_3, E6_3_2_3_5, E6_3_3, E6_5_4, E6_5_4_2 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_4_4, E13_5_3, E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_3_2, E9_3_4, E9_7_2 } from "../../finance/pcf/handles.ts";
import { E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E4_1_8 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CommunicationTemplate, DecisionTemplate, IssueTemplate, KnowledgeTemplate, ProcessTemplate, ReportTemplate, RequestTemplate, ScheduleTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const WarrantyPerformanceComputation = owed("warranty-performance", "computation", "a computation with no module yet");
const ApproveOrRejectClaimDecision = owed("approve-or-reject-claim", "decision", "a decision kind with no module yet", "approve or reject claim");
const AuthorizePaymentDecision = owed("authorize-payment", "decision", "a decision kind with no module yet", "authorize payment");
const PursueRecoveryDecision = owed("pursue-recovery", "decision", "a decision kind with no module yet", "pursue recovery");
const ReplyDocument = owed("reply", "document-kind", "a document kind with no module yet", "reply");
const ProductRegistration = owed("product-registration", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const WarrantyPolicy = owed("warranty-policy", "record-type", "the function views name it; its schema is not built");
const CorrectiveActionRequest = owed("corrective-action", "request", "a request kind with no module yet", "corrective action");
const FieldServiceAndPartRequest = owed("field-service-and-part", "request", "a request kind with no module yet", "field service and part");
const PayClaimRequest = owed("pay-claim", "request", "a request kind with no module yet", "pay claim");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const WarrantyClaimArrived = owed("warranty-claim-arrived", "trigger", "a request with no module yet", "a warranty claim arrives on a support channel");

// APQC PCF 8.0, element 12669, name: "Process warranty claims"
// APQC PCF 8.0, element 12669, definition: "Identifying, investigating, and processes warranty claims. This process includes: receipt and validation of a warranty claim; definition and diagnosis /root cause analysis of an issue and recommendation for corrective action; the determination of responsibility for settlement of the claim; the transaction being approved or denied; and the originator being notified and payment authorized. In the case of a recurring event, further investigation (definition and diagnosis or root cause analysis) is performed, and a recommendation for corrective action is made and implemented in production/design. It ends when the claim is closed. Suggested KPI"
// Ours, printed from the slots below, name: "Run the process for settling warranty claims"
// Ours, printed from the slots below, definition: "Run the process for settling warranty claims, so that settling warranty claims comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the product record, the sales order record, the product registration record and the supplier record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record, the warranty policy record and the decision rights record. What comes out is stated by the approve or reject claim decision, the authorize payment decision and the reply record. Whether it goes right is seen from the support case record and warranty performance, which activity 6.5.4.2 computes. Who answers for it is stated by the process record. It starts when a warranty claim arrives on a support channel. It reads the support policy, product, sales order, product registration, supplier, obligation, bug, payment and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record. It records the approve or reject claim and authorize payment decisions. It raises a request to pay claim, a field service and part request and a corrective action request. It compiles reply."
export const e6_3_2: Element = {
  id: "6.3.2", level: 3, parent: E6_3,
  pcf_id: 12669,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SupportCase, words: "settling warranty claims" }, {
    start: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: SalesOrder }, { record: ProductRegistration }, { record: Supplier }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ decision: ApproveOrRejectClaimDecision }, { decision: AuthorizePaymentDecision }, { record: ReplyDocument }], TEMPLATE_DRAFT),
    watched: proposed([{ record: SupportCase }, { computed: WarrantyPerformanceComputation, from: E6_5_4_2 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: ApproveOrRejectClaimDecision, type: "stored", place: "inside" },
    { record: AuthorizePaymentDecision, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: PayClaimRequest, type: "stored", place: "inside" },
    { record: FieldServiceAndPartRequest, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: WarrantyClaimArrived }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E6_5_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E6_3_3,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_5_3,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20096, name: "Receive warranty claim"
// APQC PCF 8.0, element 20096, definition: "Receiving incoming warranty claims. Route claim to correct department. Document claim."
// Ours, printed from the slots below, name: "Receive each request for repair, replacement or money back under a warranty"
// Ours, printed from the slots below, definition: "Receive each request for repair, replacement or money back under a warranty, so that whoever asks for repair, replacement or money back under a warranty gets a fair answer in time. Who asks is stated by the support case record and the relationship record. What is asked is stated by the support case record. What entitles them to it is stated by the product registration record and the warranty policy record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the approve or reject claim decision. It starts when a warranty claim arrives on a support channel. It reads the product, product registration and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_2_1: Element = {
  id: "6.3.2.1", level: 4, parent: E6_3_2,
  pcf_id: 20096,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "repair, replacement or money back under a warranty" }, {
    asker: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    asked: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: ProductRegistration }, { record: WarrantyPolicy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ApproveOrRejectClaimDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12671, name: "Validate warranty claim"
// APQC PCF 8.0, element 12671, definition: "Ensuring that the claim falls within the parameters of the warranty in question. After validation is made, the claim must be investigated."
// Ours, printed from the slots below, name: "Make the assessment of a customer's right to claim under a warranty"
// Ours, printed from the slots below, definition: "Make the assessment of a customer's right to claim under a warranty, so that whether a customer's right to claim under a warranty is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record, the warranty policy record and the obligation record. The evidence is stated by the sales order record, the product registration record and the product record. What was found is stated by the support case record. Who judges is stated by nothing, because code holds the claim against the terms and nobody judges at this step. What is done about it is stated by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case, support policy, product, sales order, product registration and obligation records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_2_2: Element = {
  id: "6.3.2.2", level: 4, parent: E6_3_2,
  pcf_id: 12671,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "a customer's right to claim under a warranty" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { record: ProductRegistration }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    by: proposed({ none: "code holds the claim against the terms and nobody judges at this step" }, TEMPLATE_DRAFT),
    next: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20097, name: "Investigate warranty issues"
// APQC PCF 8.0, element 20097, definition: "Executing investigational and analysis of warranty claims. This involves notification and definition of a warranty issue, includes the scheduling of a field service agent to perform further investigation; the request and receipt of defective parts; and diagnosis/root cause analysis. This concludes with the receipt of the result and recommendation for corrective action."
// Ours, printed from the slots below, name: "Investigate each issue with a product claimed under warranty"
// Ours, printed from the slots below, definition: "Investigate each issue with a product claimed under warranty, so that what has gone wrong with a product claimed under warranty is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the bug record. What puts it right is stated by a corrective action request that task 6.3.2.3.5 raises. Who answers for it is stated by the support case record. That it is over is shown by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case, support policy, product and bug records. It is held to the support policy record. The customer service agent performs it. It writes the support case record. It raises a field service and part request and a corrective action request."
export const e6_3_2_3: Element = {
  id: "6.3.2.3", level: 4, parent: E6_3_2,
  pcf_id: 20097,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Product, words: "a product claimed under warranty" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed({ request: CorrectiveActionRequest, raised_by: E6_3_2_3_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: FieldServiceAndPartRequest, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20098, name: "Define issue"
// APQC PCF 8.0, element 20098, definition: "Defining the issue of the claim. The warranty team will look into the issue and understand whether it is covered by the claim code or if more detail is required. Field service will be scheduled to further qualify the definition of the issue and to collect more evidence."
// Ours, printed from the slots below, name: "Define each issue with the part or function a warranty claim says failed"
// Ours, printed from the slots below, definition: "Define each issue with the part or function a warranty claim says failed, so that what has gone wrong with the part or function a warranty claim says failed is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record. What puts it right is stated by the approve or reject claim decision and a corrective action request that task 6.3.2.3.5 raises. Who answers for it is stated by the support case record. That it is over is shown by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case, support policy and product records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_2_3_1: Element = {
  id: "6.3.2.3.1", level: 5, parent: E6_3_2_3,
  pcf_id: 20098,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.28), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "the part or function a warranty claim says failed" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed([{ decision: ApproveOrRejectClaimDecision }, { request: CorrectiveActionRequest, raised_by: E6_3_2_3_5 }], TEMPLATE_DRAFT),
    owner: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to further qualify the definition of the issue and to collect more evidence", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12677, name: "Schedule field service"
// APQC PCF 8.0, element 12677, definition: "Scheduling additional investigative field service. This is performed for high priority claims or claims that require additional investigation. Field service engineers will gather additional information, perform further investigation, and qualify the definition of the issue."
// Ours, printed from the slots below, name: "Arrange the schedule for a field visit to inspect a claimed fault"
// Ours, printed from the slots below, definition: "Arrange the schedule for a field visit to inspect a claimed fault, so that everyone and everything a field visit to inspect a claimed fault needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a field service and part request that task 6.3.2.3.2 raises. When each item starts and ends is stated by nothing, because the request for the visit carries no date. Who and what each item needs is stated by a field service and part request that task 6.3.2.3.2 raises, the support case record and the product record. What must come before what is stated by nothing, because nothing says which visit comes before another. What gives way when two collide is stated by the support case record. An item is moved by nothing, because no record says who may move a visit. It starts when the support case record is written. It reads the support case and product records. It is held to the support policy record. The customer service agent performs it. It raises a field service and part request."
export const e6_3_2_3_2: Element = {
  id: "6.3.2.3.2", level: 5, parent: E6_3_2_3,
  pcf_id: 12677,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: SupportCase, words: "a field visit to inspect a claimed fault" }, {
    items: proposed({ request: FieldServiceAndPartRequest, raised_by: E6_3_2_3_2 }, TEMPLATE_DRAFT),
    times: proposed({ none: "the request for the visit carries no date" }, TEMPLATE_DRAFT),
    uses: proposed([{ request: FieldServiceAndPartRequest, raised_by: E6_3_2_3_2 }, { record: SupportCase }, { record: Product }], TEMPLATE_DRAFT),
    order: proposed({ none: "nothing says which visit comes before another" }, TEMPLATE_DRAFT),
    clash: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may move a visit" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FieldServiceAndPartRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12678, name: "Request and receive defective part"
// APQC PCF 8.0, element 12678, definition: "Requesting receipt of a defective part for further investigation."
// Ours, printed from the slots below, name: "Make each request for a faulty part to examine"
// Ours, printed from the slots below, definition: "Make each request for a faulty part to examine, so that whoever asks for a faulty part to examine gets a fair answer in time. Who asks is stated by a field service and part request that task 6.3.2.3.3 raises. What is asked is stated by a field service and part request that task 6.3.2.3.3 raises. What entitles them to it is stated by the support policy record and the warranty policy record. Who may answer it is stated by the support case record. By when it is answered is stated by nothing, because no record sets a date for the part to arrive. The answer, and why, is stated by the support case record. It starts when the support case record is written. It reads the support case and product records. It is held to the support policy record. The customer service agent performs it. It raises a field service and part request."
export const e6_3_2_3_3: Element = {
  id: "6.3.2.3.3", level: 5, parent: E6_3_2_3,
  pcf_id: 12678,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Product, words: "a faulty part to examine" }, {
    asker: proposed({ request: FieldServiceAndPartRequest, raised_by: E6_3_2_3_3 }, TEMPLATE_DRAFT),
    asked: proposed({ request: FieldServiceAndPartRequest, raised_by: E6_3_2_3_3 }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets a date for the part to arrive" }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FieldServiceAndPartRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20099, name: "Investigate issue/perform root cause analysis"
// APQC PCF 8.0, element 20099, definition: "Investigating claims by an appropriate functional representative. Once the issue has been clearly defined and diagnosed and a recommendation for corrective action is determined, it will be provided to the warranty management team."
// Ours, printed from the slots below, name: "Find the knowledge about why a product claimed under warranty failed"
// Ours, printed from the slots below, definition: "Find the knowledge about why a product claimed under warranty failed, so that what was learned about why a product claimed under warranty failed is used by those who were not there. What was learned is stated by the support case record and the bug record. That it is so is shown by the support case record. When it applies is stated by the product record and the bug record. Who knows it is stated by nothing, because the case holds the finding and not who made it. Others find it through the support case record and the bug record. When it stops being true is stated by the bug record. It starts when a warranty claim arrives on a support channel. It reads the support case, product and bug records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_2_3_4: Element = {
  id: "6.3.2.3.4", level: 5, parent: E6_3_2_3,
  pcf_id: 20099,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: Bug, words: "why a product claimed under warranty failed" }, {
    learned: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    shown_by: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    applies: proposed([{ record: Product }, { record: Bug }], TEMPLATE_DRAFT),
    holder: proposed({ none: "the case holds the finding and not who made it" }, TEMPLATE_DRAFT),
    reached: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20100, name: "Receive investigation result/recommendation for corrective action"
// APQC PCF 8.0, element 20100, definition: "Receiving investigative results to assess claim approval or denial. The warranty team will assess the results of the investigation and the recommendations for corrective action."
// Ours, printed from the slots below, name: "Receive the report on a fault investigated for a warranty claim"
// Ours, printed from the slots below, definition: "Receive the report on a fault investigated for a warranty claim, so that its readers know how a fault investigated for a warranty claim stands, and can trust the figures without asking again. Who reads it is stated by the decision rights record. What they decide with it is stated by the approve or reject claim decision and a corrective action request that task 6.3.2.3.5 raises. The period it covers is stated by nothing, because the result is about one claim and not a stretch of time. What it says is stated by the support case record. Its figures come from the support case record and the bug record. When it is due is stated by the support policy record. Who stands behind it is stated by nothing, because the case does not say who stands behind the result. It starts when a warranty claim arrives on a support channel. It reads the support case and bug records. It is held to the support policy record. The customer service agent performs it. It writes the support case record. It raises a corrective action request."
export const e6_3_2_3_5: Element = {
  id: "6.3.2.3.5", level: 5, parent: E6_3_2_3,
  pcf_id: 20100,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: SupportCase, words: "a fault investigated for a warranty claim" }, {
    readers: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: ApproveOrRejectClaimDecision }, { request: CorrectiveActionRequest, raised_by: E6_3_2_3_5 }], TEMPLATE_DRAFT),
    period: proposed({ none: "the result is about one claim and not a stretch of time" }, TEMPLATE_DRAFT),
    content: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    source: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    signed_by: proposed({ none: "the case does not say who stands behind the result" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20101, name: "Determine responsible party"
// APQC PCF 8.0, element 20101, definition: "Identifying responsible party for a claim. There is no negotiation with the supplier at this point. There can be multiple warranties applicable to the same part: a new part warranty, a new product warranty (for the product the part is installed on), and a supplier warranty from the company that last repaired the part. The information required for this decision would be the output of Receive component/part and analyze fault [19728].\""
// Ours, printed from the slots below, name: "Make the decision about who must bear the cost of a claimed fault"
// Ours, printed from the slots below, definition: "Make the decision about who must bear the cost of a claimed fault, so that the choice about who must bear the cost of a claimed fault is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the supplier record. The options are judged by the support policy record and the warranty policy record. What is known about each option is stated by the support case record and the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the support case record and the pursue recovery decision. It starts when a warranty claim arrives on a support channel. It reads the support case, product and supplier records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_2_4: Element = {
  id: "6.3.2.4", level: 4, parent: E6_3_2,
  pcf_id: 20101,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Supplier, words: "who must bear the cost of a claimed fault" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Product }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: SupportCase }, { decision: PursueRecoveryDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20102, name: "Manage pre-authorizations"
// APQC PCF 8.0, element 20102, definition: "Authorizing claims prior to submittal."
// Ours, printed from the slots below, name: "Manage each request for approval before warranty work is done and claimed"
// Ours, printed from the slots below, definition: "Manage each request for approval before warranty work is done and claimed, so that whoever asks for approval before warranty work is done and claimed gets a fair answer in time. Who asks is stated by the support case record. What is asked is stated by the support case record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the support policy record and the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case and support policy records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_2_5: Element = {
  id: "6.3.2.5", level: 4, parent: E6_3_2,
  pcf_id: 20102,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SupportPolicy, words: "approval before warranty work is done and claimed" }, {
    asker: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed([{ record: SupportPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12668, name: "Approve or reject warranty claim"
// APQC PCF 8.0, element 12668, definition: "Following Defining issue [20098], an approval or rejection with be made against the warranty claim. If it is deemed that the claim falls within the warranty parameters, the claim will be approved. If the claim is deemed to fall outside warranty parameters, the claim with be rejected."
// Ours, printed from the slots below, name: "Make the decision about accepting or turning down a warranty claim"
// Ours, printed from the slots below, definition: "Make the decision about accepting or turning down a warranty claim, so that the choice about accepting or turning down a warranty claim is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the support policy record. The options are judged by the support policy record, the warranty policy record and the obligation record. What is known about each option is stated by the support case record. Who may decide is stated by the decision rights record. What follows from it is stated by the approve or reject claim decision and the authorize payment decision. It starts when the support case record is written. It reads the support case, support policy and obligation records. It is held to the support policy and decision rights records. The founder performs it. It records the approve or reject claim decision."
export const e6_3_2_6: Element = {
  id: "6.3.2.6", level: 4, parent: E6_3_2,
  pcf_id: 12668,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ApproveOrRejectClaimDecision, words: "accepting or turning down a warranty claim" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ApproveOrRejectClaimDecision }, { decision: AuthorizePaymentDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ApproveOrRejectClaimDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_3_2 },
    { ref: DecisionRights, source: E6_3_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: proposed(["it is deemed that the claim falls within the warranty parameters","the claim is deemed to fall outside warranty parameters"], DEFINITION_CUE, 0.75, ["grounded"]),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20103, name: "Notify originator of approve/reject decision"
// APQC PCF 8.0, element 20103, definition: "Contacting the originator of whether the warranty claim has been approved or rejected."
// Ours, printed from the slots below, name: "Send the communication about the answer to a warranty claim"
// Ours, printed from the slots below, definition: "Send the communication about the answer to a warranty claim, so that the people the answer to a warranty claim matters to know what they need to know, in time to use it. Whom it is for is stated by the support case record and the relationship record. What it says is stated by the reply record and the approve or reject claim decision. In whose name it is sent is stated by nothing, because no record says in whose name a private reply is sent. Where and when it reaches them is stated by the support case record and the support policy record. What it changed is seen from the support case record. It goes out only once approved by the decision rights record. It starts when the support case record is written or the approve or reject claim decision is taken. It reads the support case, approve or reject claim and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It compiles reply."
export const e6_3_2_7: Element = {
  id: "6.3.2.7", level: 4, parent: E6_3_2,
  pcf_id: 20103,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ApproveOrRejectClaimDecision, words: "the answer to a warranty claim" }, {
    audience: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    message: proposed([{ record: ReplyDocument }, { decision: ApproveOrRejectClaimDecision }], TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name a private reply is sent" }, TEMPLATE_DRAFT),
    channel: proposed([{ record: SupportCase }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    effect: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ReplyDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20104, name: "Authorize payment"
// APQC PCF 8.0, element 20104, definition: "Allowing for a payment to be made to the claimant."
// Ours, printed from the slots below, name: "Approve each transaction for an accepted warranty claim"
// Ours, printed from the slots below, definition: "Approve each transaction for an accepted warranty claim, so that the money for an accepted warranty claim moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the support case record and the payment record. How much is stated by the authorize payment decision. What entitles it is stated by the approve or reject claim decision. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record. Where it is booked is stated by the payment record. It starts when the support case record is written or the approve or reject claim decision is taken. It reads the support case, approve or reject claim and support policy records. It is held to the support policy and decision rights records. The founder performs it. It records the authorize payment decision. It raises a request to pay claim."
export const e6_3_2_8: Element = {
  id: "6.3.2.8", level: 4, parent: E6_3_2,
  pcf_id: 20104,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("approve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: AuthorizePaymentDecision, words: "an accepted warranty claim" }, {
    parties: proposed([{ record: SupportCase }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ decision: AuthorizePaymentDecision }, TEMPLATE_DRAFT),
    reason: proposed({ decision: ApproveOrRejectClaimDecision }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuthorizePaymentDecision, type: "stored", place: "inside" },
    { record: PayClaimRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_3_2 },
    { ref: DecisionRights, source: E6_3_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20105, name: "Close claim"
// APQC PCF 8.0, element 20105, definition: "Archiving and closing the warranty claim after a final decision has been made to either approve or reject."
// Ours, printed from the slots below, name: "Close each request for warranty cover that has had its final answer"
// Ours, printed from the slots below, definition: "Close each request for warranty cover that has had its final answer, so that whoever asks for warranty cover that has had its final answer gets a fair answer in time. Who asks is stated by the support case record. What is asked is stated by the support case record. What entitles them to it is stated by the support policy record and the warranty policy record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the approve or reject claim decision and the authorize payment decision. It starts when the approve or reject claim decision is taken or the authorize payment decision is taken. It reads the support case, approve or reject claim and authorize payment records. It is held to the support policy and decision rights records. The founder performs it. It writes the support case record."
export const e6_3_2_9: Element = {
  id: "6.3.2.9", level: 4, parent: E6_3_2,
  pcf_id: 20105,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.45), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "warranty cover that has had its final answer" }, {
    asker: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: ApproveOrRejectClaimDecision }, { decision: AuthorizePaymentDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: AuthorizePaymentDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12667, name: "Reconcile warranty transaction disposition"
// APQC PCF 8.0, element 12667, definition: "Assuring that the warranty transaction has been completed."
// Ours, printed from the slots below, name: "Reconcile each transaction for warranty claims already decided"
// Ours, printed from the slots below, definition: "Reconcile each transaction for warranty claims already decided, so that the money for warranty claims already decided moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record and the authorize payment decision. What entitles it is stated by the approve or reject claim decision. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record. Where it is booked is stated by the payment record. It starts when the approve or reject claim decision is taken, the authorize payment decision is taken or the pay claim request is raised. It reads the support case, payment, approve or reject claim, authorize payment and pay claim records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_2_10: Element = {
  id: "6.3.2.10", level: 4, parent: E6_3_2,
  pcf_id: 12667,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.35), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "warranty claims already decided" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed([{ record: Payment }, { decision: AuthorizePaymentDecision }], TEMPLATE_DRAFT),
    reason: proposed({ decision: ApproveOrRejectClaimDecision }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Payment, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: AuthorizePaymentDecision, place: "inside" },
    { record: PayClaimRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
