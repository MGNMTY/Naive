// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4, E12_4_5, E12_4_5_2, E12_4_5_4, E12_4_5_6, E12_4_7 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BudgetTemplate, DecisionTemplate, IssueTemplate, PerformanceTemplate, RequirementTemplate, SupplierTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LegalPerformanceComputation = owed("legal-performance", "computation", "a computation with no module yet");
const EngageCounselDecision = owed("engage-counsel", "decision", "a decision kind with no module yet", "engage counsel");
const LegalPerformance = owed("legal-performance", "record-type", "a derived record type with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const BudgetAndPaymentRequest = owed("budget-and-payment", "request", "a request kind with no module yet", "budget and payment");
const OpenTheLegalMatterRequest = owed("open-the-legal-matter", "request", "a request kind with no module yet", "open the legal matter");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LegalMatterNeedsCounsel = owed("legal-matter-needs-counsel", "trigger", "an event with no module yet", "a legal matter needs counsel");
const LegalQuestionBeyondOwnAnswer = owed("legal-question-beyond-own-answer", "trigger", "an event with no module yet", "a legal question exceeds what the business can answer itself");

// APQC PCF 8.0, element 11048, name: "Manage outside counsel"
// APQC PCF 8.0, element 11048, definition: "Managing professionals, sought externally for assistance over legal and ethical concerns. Administer and oversee assistance from subject matter experts and professionals for sourcing expert opinion and counseling over legal and ethical matters."
// Ours, printed from the slots below, name: "Manage each supplier of legal help from outside the business"
// Ours, printed from the slots below, definition: "Manage each supplier of legal help from outside the business, so that the business can count on where legal help from outside the business comes from, and on what it pays for it. The person or organization is stated by the legal matter record and the party record. What it supplies is stated by the engage counsel decision and the legal matter record. On what terms is stated by the supplier contract record and the legal matter record. How well it does is seen from legal performance, which activity 12.4.5.6 computes. How far the business relies on it is stated by the legal matter record. Who could replace it is stated by nothing, because no record names another firm that could take over a matter. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the risk, obligation, legal matter, budget and money summary records. It is held to the decision rights record. The external relationships agent performs it. It records the engage counsel decision. It raises a request to open the legal matter and a budget and payment request. It computes legal performance."
export const e12_4_5: Element = {
  id: "12.4.5", level: 3, parent: E12_4,
  pcf_id: 11048,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SupplierTemplate, { of: LegalMatter, words: "legal help from outside the business" }, {
    who: proposed([{ record: LegalMatter }, { record: Party }], TEMPLATE_DRAFT),
    supplies: proposed([{ decision: EngageCounselDecision }, { record: LegalMatter }], TEMPLATE_DRAFT),
    terms: proposed([{ record: SupplierContract }, { record: LegalMatter }], TEMPLATE_DRAFT),
    does: proposed({ computed: LegalPerformanceComputation, from: E12_4_5_6 }, TEMPLATE_DRAFT),
    relied_on: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    instead: proposed({ none: "no record names another firm that could take over a matter" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EngageCounselDecision, type: "stored", place: "inside" },
    { record: OpenTheLegalMatterRequest, type: "stored", place: "inside" },
    { record: BudgetAndPaymentRequest, type: "stored", place: "inside" },
    { record: LegalPerformance, type: "computed", place: "inside", by: LegalPerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LegalQuestionBeyondOwnAnswer },
    { kind: "event", ref: LegalMatterNeedsCounsel },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E12_4_7,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 11056, name: "Assess problem and determine work requirements"
// APQC PCF 8.0, element 11056, definition: "Examining the problems and deciding the action requirements for engaging outside counsel. This process element calls upon the organization to internally analyze the issues for which assistance from external counsel is needed. Additionally, the organization needs to break-down the issue, identifying the tasks and exercises where outside counsel can help."
// Ours, printed from the slots below, name: "Set each requirement of the legal work an outside lawyer would do"
// Ours, printed from the slots below, definition: "Set each requirement of the legal work an outside lawyer would do, so that whoever makes the legal work an outside lawyer would do, and whoever checks it, mean the same thing by done. What must hold is stated by the engage counsel decision. Where it comes from is stated by the risk record, the obligation record and the legal matter record. What must meet it is stated by the legal matter record. By when it must hold is stated by the obligation record. That it holds is shown by the legal matter record. It is changed or dropped only by the decision rights record. Its other object is each issue with a contract, a claim or a rule that may need an outside lawyer, so that what has gone wrong with a contract, a claim or a rule that may need an outside lawyer is put right, and does not come back. What went wrong is stated by the risk record and the legal matter record. Whom it harms, and how badly, is stated by the risk record and the legal matter record. Why it happened is stated by the risk record. What puts it right is stated by the engage counsel decision. Who answers for it is stated by the risk record. That it is over is shown by the legal matter record. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the risk, obligation and legal matter records. It is held to the decision rights record. The external relationships agent performs it. It records the engage counsel decision."
export const e12_4_5_1: Element = {
  id: "12.4.5.1", level: 4, parent: E12_4_5,
  pcf_id: 11056,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: EngageCounselDecision, words: "the legal work an outside lawyer would do" }, {
    must_hold: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Risk }, { record: Obligation }, { record: LegalMatter }], TEMPLATE_DRAFT),
    met_by: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IssueTemplate, { of: LegalMatter, words: "a contract, a claim or a rule that may need an outside lawyer" }, {
      what: proposed([{ record: Risk }, { record: LegalMatter }], TEMPLATE_DRAFT),
      harmed: proposed([{ record: Risk }, { record: LegalMatter }], TEMPLATE_DRAFT),
      cause: proposed({ record: Risk }, TEMPLATE_DRAFT),
      fix: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
      owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
      closed_when: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: EngageCounselDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: LegalMatter, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11057, name: "Engage/Retain outside counsel if necessary"
// APQC PCF 8.0, element 11057, definition: "Recruiting the assistance of outside counsel for any legal and/or ethical concerns. Engage and/or retain any external counsel sought from subject matter experts and professionals."
// Ours, printed from the slots below, name: "Make the decision about hiring an outside lawyer"
// Ours, printed from the slots below, definition: "Make the decision about hiring an outside lawyer, so that the choice about hiring an outside lawyer is made once, by the one who may make it, for reasons that can be read later. The question is stated by the engage counsel decision. What could be chosen is stated by the engage counsel decision. The options are judged by the budget record and the money summary record. What is known about each option is stated by the risk record and the legal matter record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to open the legal matter that activity 12.4.5.2 raises. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the risk, legal matter, budget and money summary records. It is held to the decision rights record. The founder performs it. It records the engage counsel decision. It raises a request to open the legal matter."
export const e12_4_5_2: Element = {
  id: "12.4.5.2", level: 4, parent: E12_4_5,
  pcf_id: 11057,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: LegalMatter, words: "hiring an outside lawyer" }, {
    question: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Risk }, { record: LegalMatter }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: OpenTheLegalMatterRequest, raised_by: E12_4_5_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EngageCounselDecision, type: "stored", place: "inside" },
    { record: OpenTheLegalMatterRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_4_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11058, name: "Receive strategy/budget"
// APQC PCF 8.0, element 11058, definition: "Making a financial plan. This strategy sets out, using figures, an organization's expected future results. Enlist the finance function to support work generated by other business functions in order to build and secure their support for the budget."
// Ours, printed from the slots below, name: "Get the budget for an outside lawyer's work on a matter"
// Ours, printed from the slots below, definition: "Get the budget for an outside lawyer's work on a matter, so that what is spent on an outside lawyer's work on a matter is decided before it is spent. What the money is for is stated by the engage counsel decision and the legal matter record. How much is stated by the legal matter record. The period it covers is stated by the budget record. What has been spent is seen from legal performance, which activity 12.4.5.6 computes. What follows when it is overspent is stated by nothing, because no record says what follows when a matter runs over its budget. It is approved, and changed, only by the decision rights record. It starts when the engage counsel decision is taken. It reads the engage counsel, legal matter and budget records. It is held to the decision rights record. The external relationships agent performs it. It raises a budget and payment request."
export const e12_4_5_3: Element = {
  id: "12.4.5.3", level: 4, parent: E12_4_5,
  pcf_id: 11058,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("get", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: LegalMatter, words: "an outside lawyer's work on a matter" }, {
    for: proposed([{ decision: EngageCounselDecision }, { record: LegalMatter }], TEMPLATE_DRAFT),
    amount: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: LegalPerformanceComputation, from: E12_4_5_6 }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when a matter runs over its budget" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BudgetAndPaymentRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EngageCounselDecision, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_4_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11059, name: "Receive work product and manage/monitor case and work performed"
// APQC PCF 8.0, element 11059, definition: "Receiving deliverables from outside counsel, and monitoring the efforts committed by them. Track the progress of, collect, and validate the required work product from the subject matter experts and professionals engaged as external counsel. Verify the amount of effort dedicated by these counsels to the issue at hand, in order to confirm their fees."
// Ours, printed from the slots below, name: "Make the assessment of the work an outside lawyer does on each case"
// Ours, printed from the slots below, definition: "Make the assessment of the work an outside lawyer does on each case, so that whether the work an outside lawyer does on each case is good enough is known from evidence, and something is done about it. What is looked at is stated by the legal matter record. It is held against the legal matter record and the engage counsel decision. The evidence is stated by the invoice record. What was found is stated by the legal matter record. Who judges is stated by the activity assignments record. What is done about it is stated by a request to open the legal matter that activity 12.4.5.4 raises. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the legal matter record. It is held to the decision rights record. The external relationships agent performs it. It raises a request to open the legal matter."
export const e12_4_5_4: Element = {
  id: "12.4.5.4", level: 4, parent: E12_4_5,
  pcf_id: 11059,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: LegalMatter, words: "the work an outside lawyer does on each case" }, {
    of: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    against: proposed([{ record: LegalMatter }, { decision: EngageCounselDecision }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    found: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: OpenTheLegalMatterRequest, raised_by: E12_4_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OpenTheLegalMatterRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: LegalMatter, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("confirm their fees", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11060, name: "Process payment for legal services"
// APQC PCF 8.0, element 11060, definition: "Making payments to legal advisers for their services. Payments include addressing issues or suits by customers, suppliers, competitors, bankers, government agencies, etc."
// Ours, printed from the slots below, name: "Settle each transaction for work done by an outside lawyer"
// Ours, printed from the slots below, definition: "Settle each transaction for work done by an outside lawyer, so that the money for work done by an outside lawyer moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record and the payment record. How much is stated by the invoice record. What entitles it is stated by the legal matter record and the invoice record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the spend register record and the journal entry record. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the legal matter and budget records. It is held to the decision rights record. The external relationships agent performs it. It raises a budget and payment request."
export const e12_4_5_5: Element = {
  id: "12.4.5.5", level: 4, parent: E12_4_5,
  pcf_id: 11060,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "work done by an outside lawyer" }, {
    parties: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed([{ record: LegalMatter }, { record: Invoice }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed([{ record: SpendRegister }, { record: JournalEntry }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BudgetAndPaymentRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_4_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11061, name: "Track legal activity/performance"
// APQC PCF 8.0, element 11061, definition: "Keeping track of the legal activities and performance of the organization."
// Ours, printed from the slots below, name: "Track the performance of each legal matter"
// Ours, printed from the slots below, definition: "Track the performance of each legal matter, so that where each legal matter falls short is seen while there is still time to act. What was expected is stated by the legal matter record and the budget record. What happened is stated by the legal matter record and the money summary record. How far apart the two are is legal performance, which activity 12.4.5.6 computes. Why they differ is stated by nothing, because the figures show how far a matter missed and not why. What is done about it is stated by the engage counsel decision. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the legal matter, budget and money summary records. It is held to the decision rights record. The external relationships agent performs it. It computes legal performance."
export const e12_4_5_6: Element = {
  id: "12.4.5.6", level: 4, parent: E12_4_5,
  pcf_id: 11061,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: LegalMatter, words: "each legal matter" }, {
    expected: proposed([{ record: LegalMatter }, { record: Budget }], TEMPLATE_DRAFT),
    happened: proposed([{ record: LegalMatter }, { record: MoneySummary }], TEMPLATE_DRAFT),
    gap: proposed({ computed: LegalPerformanceComputation, from: E12_4_5_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the figures show how far a matter missed and not why" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: EngageCounselDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LegalPerformance, type: "computed", place: "inside", by: LegalPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
