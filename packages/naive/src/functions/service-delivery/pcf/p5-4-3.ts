// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_1_1_2, E5_2_2_2, E5_4, E5_4_3, E5_4_3_2, E5_4_3_4, E5_4_3_6, E5_4_3_7 } from "./handles.ts";
import { E13_1_5, E13_5_3, E13_5_4, E13_6_4, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, InformationTemplate, KnowledgeTemplate, PerformanceTemplate, ProcessTemplate, ProjectTemplate, ResourceTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementMarginComputation = owed("engagement-margin", "computation", "a computation with no module yet");
const ResourcePlanComputation = owed("resource-plan", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const CoverCapacityGapDecision = owed("cover-capacity-gap", "decision", "a decision kind with no module yet", "cover capacity gap");
const EngagementCloseReportDocument = owed("engagement-close-report", "document-kind", "a document kind with no module yet", "engagement close report");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const EngagementMargin = owed("engagement-margin", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const BillFinalAmountRequest = owed("bill-final-amount", "request", "a request kind with no module yet", "bill final amount");
const CloseSubcontractOrdersRequest = owed("close-subcontract-orders", "request", "a request kind with no module yet", "close subcontract orders");
const HarvestKnowledgeRequest = owed("harvest-knowledge", "request", "a request kind with no module yet", "harvest knowledge");
const UpdateCustomerRequest = owed("update-customer", "request", "a request kind with no module yet", "update customer");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DeliverablesAllAccepted = owed("deliverables-all-accepted", "trigger", "an event with no module yet", "every deliverable of a service engagement is accepted");
const ServiceEngagementCancelled = owed("service-engagement-cancelled", "trigger", "an event with no module yet", "a person cancels a service engagement");

// APQC PCF 8.0, element 20077, name: "Complete service delivery"
// APQC PCF 8.0, element 20077, definition: "Implementing final steps to complete service delivery to the customer. Evaluate success through project review, complete finance activities, and confirm delivery. Release resources and manage completion by harvesting knowledge and systems by archiving records."
// Ours, printed from the slots below, name: "Close the project for a service the customer has accepted"
// Ours, printed from the slots below, definition: "Close the project for a service the customer has accepted, so that a service the customer has accepted is finished once, on time, for what was agreed. What it makes is stated by the service engagement record and the engagement close report record. What is in it and out of it is stated by the service engagement record and the customer contract record. When it starts and ends is stated by the service engagement record. The money and hours it may use are stated by the service engagement record and engagement margin, which activity 5.1.1.2 computes. Who works on it is stated by the service engagement record. What could stop it is stated by nothing, because no record says what could stop a service from being closed. The result is accepted only by the service engagement record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement, engagement margin, invoice, purchase order and customer contract records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to bill final amount, a request to harvest knowledge, a request to close subcontract orders and a request to update customer. It compiles engagement close report."
export const e5_4_3: Element = {
  id: "5.4.3", level: 3, parent: E5_4,
  pcf_id: 20077,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("close", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: ServiceEngagement, words: "a service the customer has accepted" }, {
    result: proposed([{ record: ServiceEngagement }, { record: EngagementCloseReportDocument }], TEMPLATE_DRAFT),
    scope: proposed([{ record: ServiceEngagement }, { record: CustomerContract }], TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ServiceEngagement }, { computed: EngagementMarginComputation, from: E5_1_1_2 }], TEMPLATE_DRAFT),
    people: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    risks: proposed({ none: "no record says what could stop a service from being closed" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: EngagementCloseReportDocument, type: "compiled", place: "inside" },
    { record: BillFinalAmountRequest, type: "stored", place: "inside" },
    { record: HarvestKnowledgeRequest, type: "stored", place: "inside" },
    { record: CloseSubcontractOrdersRequest, type: "stored", place: "inside" },
    { record: UpdateCustomerRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: EngagementMargin, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DeliverablesAllAccepted },
    { kind: "event", ref: ServiceEngagementCancelled },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to complete service delivery to the customer", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: proposed([{"to":E13_5_3,"kind":"input"},{"to":E13_5_4,"kind":"input"},{"to":E13_6_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20078, name: "Conduct service delivery/project review and evaluate success"
// APQC PCF 8.0, element 20078, definition: "Reviewing the entire service delivery process to evaluate the success of the project from beginning to end."
// Ours, printed from the slots below, name: "Review the performance of a finished service"
// Ours, printed from the slots below, definition: "Review the performance of a finished service, so that where a finished service falls short is seen while there is still time to act. What was expected is stated by the service engagement record. What happened is stated by the service engagement record and engagement margin, which activity 5.1.1.2 computes. How far apart the two are is engagement margin, which activity 5.1.1.2 computes. Why they differ is stated by the service engagement record. What is done about it is stated by the engagement close report record and a request to harvest knowledge that activity 5.4.3.6 raises. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement and engagement margin records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It compiles engagement close report."
export const e5_4_3_1: Element = {
  id: "5.4.3.1", level: 4, parent: E5_4_3,
  pcf_id: 20078,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceEngagement, words: "a finished service" }, {
    expected: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    happened: proposed([{ record: ServiceEngagement }, { computed: EngagementMarginComputation, from: E5_1_1_2 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: EngagementMarginComputation, from: E5_1_1_2 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    answer: proposed([{ record: EngagementCloseReportDocument }, { request: HarvestKnowledgeRequest, raised_by: E5_4_3_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: EngagementCloseReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: EngagementMargin, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20079, name: "Complete/finalize financial management activities"
// APQC PCF 8.0, element 20079, definition: "Ensuring all payments are received and all activates therein are completed."
// Ours, printed from the slots below, name: "Settle each transaction for a finished service"
// Ours, printed from the slots below, definition: "Settle each transaction for a finished service, so that the money for a finished service moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by a request to bill final amount that activity 5.4.3.2 raises and the invoice record. What entitles it is stated by the customer contract record and the service engagement record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the service engagement record is written. It reads the service engagement and invoice records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a request to bill final amount."
export const e5_4_3_2: Element = {
  id: "5.4.3.2", level: 4, parent: E5_4_3,
  pcf_id: 20079,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "a finished service" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed([{ request: BillFinalAmountRequest, raised_by: E5_4_3_2 }, { record: Invoice }], TEMPLATE_DRAFT),
    reason: proposed([{ record: CustomerContract }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BillFinalAmountRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20080, name: "Confirm delivery according to contract terms"
// APQC PCF 8.0, element 20080, definition: "Confirming that the organization has satisfied all terms of the delivery contract set forth in collaboration between the organization and customer."
// Ours, printed from the slots below, name: "Make the assessment of the work delivered under a customer's contract"
// Ours, printed from the slots below, definition: "Make the assessment of the work delivered under a customer's contract, so that whether the work delivered under a customer's contract is good enough is known from evidence, and something is done about it. What is looked at is stated by the service engagement record. It is held against the customer contract record. The evidence is stated by the service engagement record. What was found is stated by the service engagement record. Who judges is stated by nothing, because code holds the work against the terms and no record names a person who judges it. What is done about it is stated by the service engagement record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement and customer contract records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_3_3: Element = {
  id: "5.4.3.3", level: 4, parent: E5_4_3,
  pcf_id: 20080,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerContract, words: "the work delivered under a customer's contract" }, {
    of: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    against: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    found: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    by: proposed({ none: "code holds the work against the terms and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20081, name: "Release resources"
// APQC PCF 8.0, element 20081, definition: "Discharging leveraged resources from service delivery commitments upon completion. Returning resources to the resource pool."
// Ours, printed from the slots below, name: "Free up the resources for the next service"
// Ours, printed from the slots below, definition: "Free up the resources for the next service, so that the work of the next service is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by resource plan, which activity 5.2.2.2 computes. What is there is stated by the service engagement record and a request to close subcontract orders that activity 5.4.3.4 raises. When it is needed is stated by resource plan, which activity 5.2.2.2 computes. Where it comes from is stated by the service engagement record and the purchase order record. What it costs is stated by the budget record. What happens when there is not enough is stated by the cover capacity gap decision. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement and purchase order records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to close subcontract orders."
export const e5_4_3_4: Element = {
  id: "5.4.3.4", level: 4, parent: E5_4_3,
  pcf_id: 20081,
  verb: { generic: proposed("separate", TEMPLATE_DRAFT), content: proposed("free up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceEngagement, words: "the next service" }, {
    what: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    have: proposed([{ record: ServiceEngagement }, { request: CloseSubcontractOrdersRequest, raised_by: E5_4_3_4 }], TEMPLATE_DRAFT),
    when: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    from: proposed([{ record: ServiceEngagement }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: CloseSubcontractOrdersRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20082, name: "Manage service delivery completion"
// APQC PCF 8.0, element 20082, definition: "Ensuring that all aspects of the service delivery process are completed both internally and externally."
// Ours, printed from the slots below, name: "Manage the process for clearing every open item before a service is closed"
// Ours, printed from the slots below, definition: "Manage the process for clearing every open item before a service is closed, so that clearing every open item before a service is closed comes out the same way each time, whoever does the work. What starts it is stated by the service engagement record. What it takes in is stated by the service engagement record, a request to bill final amount that activity 5.4.3.2 raises and a request to close subcontract orders that activity 5.4.3.4 raises. The steps are stated by nothing, because no record lists the steps from the last accepted work to a closed service. The rules it is held to are stated by the decision rights record. What comes out is stated by the service engagement record. Whether it goes right is seen from the service engagement record. Who answers for it is stated by nothing, because no record names who answers for closing a service. It starts when the bill final amount request is raised or the close subcontract orders request is raised. It reads the service engagement, bill final amount and close subcontract orders records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_3_5: Element = {
  id: "5.4.3.5", level: 4, parent: E5_4_3,
  pcf_id: 20082,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceEngagement, words: "clearing every open item before a service is closed" }, {
    start: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceEngagement }, { request: BillFinalAmountRequest, raised_by: E5_4_3_2 }, { request: CloseSubcontractOrdersRequest, raised_by: E5_4_3_4 }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record lists the steps from the last accepted work to a closed service" }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    watched: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for closing a service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: BillFinalAmountRequest, place: "inside" },
    { record: CloseSubcontractOrdersRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20083, name: "Harvest knowledge"
// APQC PCF 8.0, element 20083, definition: "Garnering feedback from all avenues to collect a knowledge base concerning services rendered."
// Ours, printed from the slots below, name: "Gather the knowledge about how a finished service went"
// Ours, printed from the slots below, definition: "Gather the knowledge about how a finished service went, so that what was learned about how a finished service went is used by those who were not there. What was learned is stated by the service engagement record. That it is so is shown by the service engagement record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through a request to harvest knowledge that activity 5.4.3.6 raises and the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to harvest knowledge."
export const e5_4_3_6: Element = {
  id: "5.4.3.6", level: 4, parent: E5_4_3,
  pcf_id: 20083,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.61), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: ServiceEngagement, words: "how a finished service went" }, {
    learned: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ request: HarvestKnowledgeRequest, raised_by: E5_4_3_6 }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: HarvestKnowledgeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20084, name: "Archive records and update systems"
// APQC PCF 8.0, element 20084, definition: "Completing and archiving all records associated with requested services. Update all necessary systems to reflect those changes."
// Ours, printed from the slots below, name: "Archive the information about a closed service and its customer"
// Ours, printed from the slots below, definition: "Archive the information about a closed service and its customer, so that anyone who may see it can rely on what is on record about a closed service and its customer. What it says is stated by the service engagement record and a request to update customer that activity 5.4.3.7 raises. Where it comes from is stated by the service engagement record. What it is used for is stated by the knowledge article record and the relationship record. That it is right is shown by the service engagement record. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to update customer."
export const e5_4_3_7: Element = {
  id: "5.4.3.7", level: 4, parent: E5_4_3,
  pcf_id: 20084,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: ServiceEngagement, words: "a closed service and its customer" }, {
    holds: proposed([{ record: ServiceEngagement }, { request: UpdateCustomerRequest, raised_by: E5_4_3_7 }], TEMPLATE_DRAFT),
    source: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: KnowledgeArticle }, { record: Relationship }], TEMPLATE_DRAFT),
    correct: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: UpdateCustomerRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reflect those changes", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
