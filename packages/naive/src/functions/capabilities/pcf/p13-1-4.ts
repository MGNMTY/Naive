// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1, E13_1_4, E13_1_4_1, E13_1_4_3, E13_1_5, E13_1_5_1, E13_8_11 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { MetricTemplate, PerformanceTemplate, ProcessTemplate, ReportTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ImprovementOpportunitiesComputation = owed("improvement-opportunities", "computation", "a computation with no module yet");
const ProcessPerformanceReportDocument = owed("process-performance-report", "document-kind", "a document kind with no module yet", "process performance report");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");
const ProcessTrainingRequest = owed("process-training", "request", "a request kind with no module yet", "process training");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProcessReviewDue = owed("process-review-due", "trigger", "a schedule with no module yet", "the weekly process review falls due");
const ReadingCrossedDecisionCriteria = owed("reading-crossed-decision-criteria", "trigger", "an event with no module yet", "a reading crosses its measure's decision criteria");

// APQC PCF 8.0, element 16392, name: "Manage process performance"
// APQC PCF 8.0, element 16392, definition: "Evaluating and handling the performance of business processes. Provide training to process owners. Support the execution of business processes. Measure and report the performance of the business processes."
// Ours, printed from the slots below, name: "Manage the performance of each process the business runs"
// Ours, printed from the slots below, definition: "Manage the performance of each process the business runs, so that where each process the business runs falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is the process performance report record. Why they differ is stated by the postmortem record. What is done about it is stated by improvement opportunities, which activity 13.1.5.1 computes and a process training request that activity 13.1.4.1 raises. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process, metric, metric reading and postmortem records. It is held to the quality plan record. The capabilities agent performs it. It writes the process and metric records. It raises a process training request. It compiles process performance report."
export const e13_1_4: Element = {
  id: "13.1.4", level: 3, parent: E13_1,
  pcf_id: 16392,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Process, words: "each process the business runs" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ record: ProcessPerformanceReportDocument }, TEMPLATE_DRAFT),
    causes: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, { request: ProcessTrainingRequest, raised_by: E13_1_4_1 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: ProcessTrainingRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: QualityPlan, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ProcessReviewDue },
    { kind: "event", ref: ReadingCrossedDecisionCriteria },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16393, name: "Provide process training"
// APQC PCF 8.0, element 16393, definition: "Providing training for the employees and process owners that administer the business processes. Design internal training programs or source third party agencies to provide the skills and training necessary."
// Ours, printed from the slots below, name: "Ask for the training in running a process"
// Ours, printed from the slots below, definition: "Ask for the training in running a process, so that people can do what running a process asks of them, and not only recall it. What people cannot do yet is stated by a process training request that activity 13.1.4.1 raises and the skill record. Who is trained is stated by the process record. What they learn is stated by the process record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process and metric reading records. It is held to the quality plan record. The capabilities agent performs it. It raises a process training request."
export const e13_1_4_1: Element = {
  id: "13.1.4.1", level: 4, parent: E13_1_4,
  pcf_id: 16393,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Process, words: "running a process" }, {
    gap: proposed([{ request: ProcessTrainingRequest, raised_by: E13_1_4_1 }, { record: Skill }], TEMPLATE_DRAFT),
    who: proposed({ record: Process }, TEMPLATE_DRAFT),
    content: proposed({ record: Process }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide the skills and training necessary", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16394, name: "Support process execution"
// APQC PCF 8.0, element 16394, definition: "Assisting and executing the business processes. Use business process execution language (BEPL), which is a standard, executable language for specifying actions within the business processes with the use of web services."
// Ours, printed from the slots below, name: "Support the process for work that is under way"
// Ours, printed from the slots below, definition: "Support the process for work that is under way, so that work that is under way comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the quality plan record. What comes out is stated by the process record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process record. It is held to the quality plan record. The capabilities agent performs it. It writes the process record."
export const e13_1_4_2: Element = {
  id: "13.1.4.2", level: 4, parent: E13_1_4,
  pcf_id: 16394,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "work that is under way" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16395, name: "Measure and report process performance"
// APQC PCF 8.0, element 16395, definition: "Defining and using performance indicators to consider the financial perspective, customer perspective, internal process perspective, and learning perspective of the organization."
// Ours, printed from the slots below, name: "Write the report on the running of each process"
// Ours, printed from the slots below, definition: "Write the report on the running of each process, so that its readers know how the running of each process stands, and can trust the figures without asking again. Who reads it is stated by the process record. What they decide with it is stated by improvement opportunities, which activity 13.1.5.1 computes. The period it covers is stated by the metric reading record. What it says is stated by the process performance report record. Its figures come from the metric reading record and the postmortem record. When it is due is stated by the metric record. Who stands behind it is stated by the process record. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process, metric, metric reading and postmortem records. It is held to the quality plan record. The capabilities agent performs it. It writes the process and metric records. It compiles process performance report."
export const e13_1_4_3: Element = {
  id: "13.1.4.3", level: 4, parent: E13_1_4,
  pcf_id: 16395,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.48), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ProcessPerformanceReportDocument, words: "the running of each process" }, {
    readers: proposed({ record: Process }, TEMPLATE_DRAFT),
    decides: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: ProcessPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { record: Postmortem }], TEMPLATE_DRAFT),
    due: proposed({ record: Metric }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20141, name: "Identify additional metrics as required"
// APQC PCF 8.0, element 20141, definition: "Determining the need for additional performance indicators that would be necessary to successfully achieve the business goal."
// Ours, printed from the slots below, name: "Add each metric of a process that today's figures do not explain"
// Ours, printed from the slots below, definition: "Add each metric of a process that today's figures do not explain, so that how a process that today's figures do not explain is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process and metric records. It is held to the quality plan record. The capabilities agent performs it. It writes the metric record."
export const e13_1_4_3_1: Element = {
  id: "13.1.4.3.1", level: 5, parent: E13_1_4_3,
  pcf_id: 20141,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("add", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Process, words: "a process that today's figures do not explain" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
