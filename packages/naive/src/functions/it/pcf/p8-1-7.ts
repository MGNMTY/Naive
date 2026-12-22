// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_1, E8_1_7, E8_1_7_1 } from "./handles.ts";
import { E13_1_5, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, FeedbackTemplate, IssueTemplate, PerformanceTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const BreachActionDecision = owed("breach-action", "decision", "a decision kind with no module yet", "breach action");
const ItPerformanceReportDocument = owed("it-performance-report", "document-kind", "a document kind with no module yet", "IT performance report");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const ItServicePerformance = owed("it-service-performance", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ItServiceLevelBreached = owed("it-service-level-breached", "trigger", "an event with no module yet", "an IT service level is breached");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 20648, name: "Analyze service performance"
// APQC PCF 8.0, element 20648, definition: "Proactively manage IT service levels against IT customer requirements."
// Ours, printed from the slots below, name: "Review the performance of the IT services people use"
// Ours, printed from the slots below, definition: "Review the performance of the IT services people use, so that where the IT services people use falls short is seen while there is still time to act. What was expected is stated by the it service level record. What happened is stated by the incident record, the service request record and the support case record. How far apart the two are is it service performance, which activity 8.1.7.1 computes. Why they differ is stated by the incident record and the bug record. What is done about it is stated by the breach action decision. It starts when a period ends or an IT service level is breached. It reads the it service level, incident, service request, support case, bug and spend register records. The IT agent performs it. It records the breach action decision. It computes it service performance. It compiles IT performance report."
export const e8_1_7: Element = {
  id: "8.1.7", level: 3, parent: E8_1,
  pcf_id: 20648,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ItServiceLevel, words: "the IT services people use" }, {
    expected: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Incident }, { record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: Incident }, { record: Bug }], TEMPLATE_DRAFT),
    answer: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItServicePerformance, type: "computed", place: "inside", by: ItServicePerformanceComputation },
    { record: BreachActionDecision, type: "stored", place: "inside" },
    { record: ItPerformanceReportDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ItServiceLevelBreached },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E5_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20649, name: "Assess SLA compliance"
// APQC PCF 8.0, element 20649, definition: "Gather data from each service target defined in an SLA for a time segment or review period to evaluate an overall performance percentage."
// Ours, printed from the slots below, name: "Make the assessment of each IT service's record of keeping its promises"
// Ours, printed from the slots below, definition: "Make the assessment of each IT service's record of keeping its promises, so that whether each IT service's record of keeping its promises is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record. It is held against the it service level record. The evidence is stated by the incident record and the service request record. What was found is stated by it service performance, which activity 8.1.7.1 computes. Who judges is stated by nothing, because code works out the result from the targets. What is done about it is stated by the breach action decision. It starts when a period ends or an IT service level is breached. It reads the it service level, incident and service request records. The IT agent performs it. It computes it service performance."
export const e8_1_7_1: Element = {
  id: "8.1.7.1", level: 4, parent: E8_1_7,
  pcf_id: 20649,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ItServiceLevel, words: "each IT service's record of keeping its promises" }, {
    of: proposed({ record: Service }, TEMPLATE_DRAFT),
    against: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Incident }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the result from the targets" }, TEMPLATE_DRAFT),
    next: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServicePerformance, type: "computed", place: "inside", by: ItServicePerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to evaluate an overall performance percentage", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20650, name: "Triage SLA compliance issues"
// APQC PCF 8.0, element 20650, definition: "Prioritizing SLA compliance issues and plan for remediation."
// Ours, printed from the slots below, name: "Answer each issue with an IT service that missed its promised level"
// Ours, printed from the slots below, definition: "Answer each issue with an IT service that missed its promised level, so that what has gone wrong with an IT service that missed its promised level is put right, and does not come back. What went wrong is stated by it service performance, which activity 8.1.7.1 computes. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record and the bug record. What puts it right is stated by the breach action decision. Who answers for it is stated by the service record. That it is over is shown by it service performance, which activity 8.1.7.1 computes. It starts when the it service performance record is written. It reads the it service performance, it service level, incident and bug records. The founder performs it. It records the breach action decision."
export const e8_1_7_2: Element = {
  id: "8.1.7.2", level: 4, parent: E8_1_7,
  pcf_id: 20650,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ItServiceLevel, words: "an IT service that missed its promised level" }, {
    what: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Incident }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BreachActionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServicePerformance, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20647, name: "Collect feedback about IT products and services"
// APQC PCF 8.0, element 20647, definition: "Collecting customer feedback about IT products and services effectiveness based on overall satisfaction. The data is collected through surveys, customer responses, and feedbacks based on the delivered products/services."
// Ours, printed from the slots below, name: "Collect the feedback on IT services"
// Ours, printed from the slots below, definition: "Collect the feedback on IT services, so that what people think of IT services changes what the business does next. Who gave it is stated by the service request record and the support case record. What it is about is stated by the service request record and the support case record. What they said is stated by the service request record and the support case record. What it adds up to is stated by the IT performance report record. What was done with it is stated by the service request record and the support case record. It starts when a period ends or an IT service level is breached. It reads the service request and support case records. The IT agent performs it. It compiles IT performance report."
export const e8_1_7_3: Element = {
  id: "8.1.7.3", level: 4, parent: E8_1_7,
  pcf_id: 20647,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FeedbackTemplate, { of: Service, words: "IT services" }, {
    from: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    about: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    says: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    means: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20938, name: "Synthesize and distribute IT performance information"
// APQC PCF 8.0, element 20938, definition: "Providing stakeholders with collected IT performance measures for further development based on evaluation."
// Ours, printed from the slots below, name: "Send the report on each IT service beside its promised level"
// Ours, printed from the slots below, definition: "Send the report on each IT service beside its promised level, so that its readers know how each IT service beside its promised level stands, and can trust the figures without asking again. Who reads it is stated by the service record. What they decide with it is stated by the breach action decision. The period it covers is stated by the IT performance report record. What it says is stated by the IT performance report record. Its figures come from it service performance, which activity 8.1.7.1 computes, the service request record, the support case record and the spend register record. When it is due is stated by the IT performance report record. Who stands behind it is stated by the service record. It starts when the it service performance record is written or the breach action decision is taken. It reads the it service performance, breach action, service request, support case and spend register records. The IT agent performs it. It compiles IT performance report."
export const e8_1_7_4: Element = {
  id: "8.1.7.4", level: 4, parent: E8_1_7,
  pcf_id: 20938,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.47), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ItPerformanceReportDocument, words: "each IT service beside its promised level" }, {
    readers: proposed({ record: Service }, TEMPLATE_DRAFT),
    decides: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: ServiceRequest }, { record: SupportCase }, { record: SpendRegister }], TEMPLATE_DRAFT),
    due: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServicePerformance, place: "inside" },
    { record: BreachActionDecision, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
