// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_10, E13_10_1_5, E13_10_2, E13_10_2_1, E13_10_2_2, E13_10_2_3 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, PerformanceTemplate, ProgramTemplate, ReportTemplate, RequestTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SustainabilityPolicyDecision = owed("sustainability-policy", "decision", "a decision kind with no module yet", "sustainability policy");
const ReplyDocument = owed("reply", "document-kind", "a document kind with no module yet", "reply");
const SustainabilityStatementDocument = owed("sustainability-statement", "document-kind", "a document kind with no module yet", "sustainability statement");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const SendStatementRequest = owed("send-statement", "request", "a request kind with no module yet", "send statement");
const SustainabilityProjectRequest = owed("sustainability-project", "request", "a request kind with no module yet", "sustainability project");
const SustainabilityTrainingRequest = owed("sustainability-training", "request", "a request kind with no module yet", "sustainability training");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const SustainabilityQuestionAsked = owed("sustainability-question-asked", "trigger", "a request with no module yet", "a stakeholder asks about sustainability");

// APQC PCF 8.0, element 21598, name: "Manage sustainability capability"
// APQC PCF 8.0, element 21598, definition: "Managing sustainability across the organization. Provide training, support, reporting, and oversight to the distributed sustainability efforts across functional units and support services."
// Ours, printed from the slots below, name: "Run the program for sustainability work across the business"
// Ours, printed from the slots below, definition: "Run the program for sustainability work across the business, so that the separate work on sustainability work across the business adds up to one lasting benefit. The benefit it serves is stated by the goal record and the sustainability policy decision. The work it holds together is stated by a sustainability training request that activity 13.10.2.1 raises and a sustainability project request that activity 13.10.1.5 raises. Who takes part is stated by nothing, because nothing written says which teams take part and how they join. The rules it runs by are stated by the sustainability policy decision. The money it may use is stated by the money summary record. Whether the benefit comes is seen from the sustainability statement record. It is changed or ended only by the decision rights record. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading, relationship and money summary records. It is held to the publication policy record. The capabilities agent performs it. It raises a sustainability training request and a request to send statement. It compiles sustainability statement."
export const e13_10_2: Element = {
  id: "13.10.2", level: 3, parent: E13_10,
  pcf_id: 21598,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Project, words: "sustainability work across the business" }, {
    benefit: proposed([{ record: Goal }, { decision: SustainabilityPolicyDecision }], TEMPLATE_DRAFT),
    work: proposed([{ request: SustainabilityTrainingRequest, raised_by: E13_10_2_1 }, { request: SustainabilityProjectRequest, raised_by: E13_10_1_5 }], TEMPLATE_DRAFT),
    members: proposed({ none: "nothing written says which teams take part and how they join" }, TEMPLATE_DRAFT),
    rules: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    progress: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SustainabilityStatementDocument, type: "compiled", place: "inside" },
    { record: SustainabilityTrainingRequest, type: "stored", place: "inside" },
    { record: SendStatementRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "request", ref: SustainabilityQuestionAsked },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21599, name: "Provide sustainability training"
// APQC PCF 8.0, element 21599, definition: "Providing sustainability training and awareness. Plan, prepare, and oversee delivery of sustainability education and enablement activities."
// Ours, printed from the slots below, name: "Arrange the training in working sustainably"
// Ours, printed from the slots below, definition: "Arrange the training in working sustainably, so that people can do what working sustainably asks of them, and not only recall it. What people cannot do yet is stated by nothing, because no record says who lacks which skill in this yet. Who is trained is stated by the training plan record. What they learn is stated by a sustainability training request that activity 13.10.2.1 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when a period ends or a stakeholder asks about sustainability. It is held to the publication policy record. The capabilities agent performs it. It raises a sustainability training request."
export const e13_10_2_1: Element = {
  id: "13.10.2.1", level: 4, parent: E13_10_2,
  pcf_id: 21599,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingPlan, words: "working sustainably" }, {
    gap: proposed({ none: "no record says who lacks which skill in this yet" }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed({ request: SustainabilityTrainingRequest, raised_by: E13_10_2_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: hole("the process lists readings, relationships and money, and none of them says who needs training or in what"),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21600, name: "Provide sustainability support"
// APQC PCF 8.0, element 21600, definition: "Providing support for sustainability activities. Augment functional units and support teams with coaching, mentoring, and SME capacity to perform sustainability projects and activities."
// Ours, printed from the slots below, name: "Answer each request for an answer about sustainability"
// Ours, printed from the slots below, definition: "Answer each request for an answer about sustainability, so that whoever asks for an answer about sustainability gets a fair answer in time. Who asks is stated by the relationship record. What is asked is stated by the relationship record. What entitles them to it is stated by nothing, because nothing written says who has a right to an answer. Who may answer it is stated by a request to send statement that activity 13.10.2.2 raises. By when it is answered is stated by nothing, because no time is set for an answer. The answer, and why, is stated by the sustainability statement record and the reply record. It starts when a period ends or a stakeholder asks about sustainability. It reads the relationship and sustainability statement records. It is held to the publication policy record. The capabilities agent performs it. It raises a request to send statement."
export const e13_10_2_2: Element = {
  id: "13.10.2.2", level: 4, parent: E13_10_2,
  pcf_id: 21600,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Relationship, words: "an answer about sustainability" }, {
    asker: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    asked: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "nothing written says who has a right to an answer" }, TEMPLATE_DRAFT),
    answered_by: proposed({ request: SendStatementRequest, raised_by: E13_10_2_2 }, TEMPLATE_DRAFT),
    due: proposed({ none: "no time is set for an answer" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: SustainabilityStatementDocument }, { record: ReplyDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SendStatementRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: SustainabilityStatementDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21601, name: "Perform sustainability reporting"
// APQC PCF 8.0, element 21601, definition: "Conducting and supporting sustainability reporting. Collect, analyze, and report sustainability performance to requirements. Align reporting across functional units and support teams."
// Ours, printed from the slots below, name: "Put together the report on sustainability"
// Ours, printed from the slots below, definition: "Put together the report on sustainability, so that its readers know how sustainability stands, and can trust the figures without asking again. Who reads it is stated by the relationship record. What they decide with it is stated by the goal record. The period it covers is stated by the metric reading record. What it says is stated by the sustainability statement record. Its figures come from the metric reading record and the money summary record. When it is due is stated by the obligation record and the metric record. Who stands behind it is stated by the publication policy record. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading and money summary records. It is held to the publication policy record. The capabilities agent performs it. It compiles sustainability statement."
export const e13_10_2_3: Element = {
  id: "13.10.2.3", level: 4, parent: E13_10_2,
  pcf_id: 21601,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("put together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Metric, words: "sustainability" }, {
    readers: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    decides: proposed({ record: Goal }, TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { record: MoneySummary }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: Metric }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21602, name: "Measure sustainability performance"
// APQC PCF 8.0, element 21602, definition: "Measuring sustainability performance. Setup, collect, and validate sustainability data. Conduct audits and inspections. Evaluate results to requirements and targets. Identify and track resolution of gaps and variances."
// Ours, printed from the slots below, name: "Measure the performance of sustainability work"
// Ours, printed from the slots below, definition: "Measure the performance of sustainability work, so that where sustainability work falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is the sustainability statement record. Why they differ is stated by nothing, because nothing written says why a sustainability figure missed its target. What is done about it is stated by the goal record and the sustainability policy decision. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading and money summary records. It is held to the publication policy record. The capabilities agent performs it. It compiles sustainability statement."
export const e13_10_2_3_1: Element = {
  id: "13.10.2.3.1", level: 5, parent: E13_10_2_3,
  pcf_id: 21602,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "sustainability work" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    causes: proposed({ none: "nothing written says why a sustainability figure missed its target" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Goal }, { decision: SustainabilityPolicyDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21603, name: "Prepare sustainability statements"
// APQC PCF 8.0, element 21603, definition: "Preparing sustainability statements. Given the multitude of potential audiences for reporting, alignment and consistency of sustainability statements provides clarity and reusability for those audiences."
// Ours, printed from the slots below, name: "Prepare the communication about the business's sustainability record"
// Ours, printed from the slots below, definition: "Prepare the communication about the business's sustainability record, so that the people the business's sustainability record matters to know what they need to know, in time to use it. Whom it is for is stated by the relationship record and the publication policy record. What it says is stated by the sustainability statement record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because nothing measures what readers do after reading the statement. It goes out only once approved by the publication policy record and the decision rights record. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading and money summary records. It is held to the publication policy record. The capabilities agent performs it. It compiles sustainability statement."
export const e13_10_2_3_2: Element = {
  id: "13.10.2.3.2", level: 5, parent: E13_10_2_3,
  pcf_id: 21603,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CommunicationTemplate, { of: Metric, words: "the business's sustainability record" }, {
    audience: proposed([{ record: Relationship }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    message: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "nothing measures what readers do after reading the statement" }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: PublicationPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
