// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_1, E13_1_5, E13_1_5_1, E13_1_5_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, DecisionTemplate, IdeaTemplate, ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ImprovementOpportunitiesComputation = owed("improvement-opportunities", "computation", "a computation with no module yet");
const GovernanceApproachDecision = owed("governance-approach", "decision", "a decision kind with no module yet", "governance approach");
const ImprovementMethodDecision = owed("improvement-method", "decision", "a decision kind with no module yet", "improvement method");
const ProcessPerformanceReportDocument = owed("process-performance-report", "document-kind", "a document kind with no module yet", "process performance report");
const ImprovementOpportunities = owed("improvement-opportunities", "record-type", "a derived record type with no module yet");
const ImprovementProjectRequest = owed("improvement-project", "request", "a request kind with no module yet", "improvement project");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BenchmarkGapFound = owed("benchmark-gap-found", "trigger", "an event with no module yet", "a benchmark shows a gap");
const PostmortemNamedProcessCondition = owed("postmortem-named-process-condition", "trigger", "an event with no module yet", "a postmortem names a process condition");
const ReadingMissedTarget = owed("reading-missed-target", "trigger", "an event with no module yet", "a reading misses its target");

// APQC PCF 8.0, element 21453, name: "Improve processes"
// APQC PCF 8.0, element 21453, definition: "Identifying, selecting, and managing improvements. Based on the type and scope of the improvement, determination of the appropriate improvement methodology (e.g., Lean, Six Sigma, etc.) should guide the effort. This includes continuous improvement, process redesign, process reengineering, and application of the organizations approaches for Manage projects."
// Ours, printed from the slots below, name: "Make each change to a process that could run better"
// Ours, printed from the slots below, definition: "Make each change to a process that could run better, so that a process that could run better is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record. Why it is made is stated by improvement opportunities, which activity 13.1.5.1 computes. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when a process is changed. How it is undone is stated by nothing, because no record keeps how a change to a process is undone. It is approved only by the decision rights record. That it took hold is shown by the metric reading record and the process performance report record. It starts when a reading misses its target, a postmortem names a process condition or a benchmark shows a gap. It reads the process, metric reading, postmortem, benchmark comparison and goal records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record. It records the improvement method decision. It raises an improvement project request. It computes improvement opportunities."
export const e13_1_5: Element = {
  id: "13.1.5", level: 3, parent: E13_1,
  pcf_id: 21453,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "a process that could run better" }, {
    from_to: proposed({ record: Process }, TEMPLATE_DRAFT),
    reason: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    touches: proposed({ record: Process }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a process is changed" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how a change to a process is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed([{ record: MetricReading }, { record: ProcessPerformanceReportDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Process, type: "stored", place: "inside" },
    { record: ImprovementOpportunities, type: "computed", place: "inside", by: ImprovementOpportunitiesComputation },
    { record: ImprovementMethodDecision, type: "stored", place: "inside" },
    { record: ImprovementProjectRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: GovernanceApproachDecision, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReadingMissedTarget },
    { kind: "event", ref: PostmortemNamedProcessCondition },
    { kind: "event", ref: BenchmarkGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16397, name: "Identify and select improvement opportunities"
// APQC PCF 8.0, element 16397, definition: "Helping a process owner to identify, analyze, and improve existing business processes within an organization to meet new goals and objectives."
// Ours, printed from the slots below, name: "Find and choose each idea for making a process better"
// Ours, printed from the slots below, definition: "Find and choose each idea for making a process better, so that a good idea for making a process better is not lost, and a weak one is dropped early. The thing itself is stated by improvement opportunities, which activity 13.1.5.1 computes. Who had it is stated by nothing, because code finds it from readings, postmortems and comparisons, so no person had it first. The need it would meet is stated by the goal record and the metric reading record. What it could be worth is stated by the benchmark comparison record. The cheapest way to find out is stated by nothing, because no record says how an improvement is tried out cheaply. Whether it is taken up, kept or dropped is stated by nothing, because no record holds which improvements a person picked. It starts when a reading misses its target, a postmortem names a process condition or a benchmark shows a gap. It reads the process, metric reading, postmortem, benchmark comparison and goal records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It computes improvement opportunities."
export const e13_1_5_1: Element = {
  id: "13.1.5.1", level: 4, parent: E13_1_5,
  pcf_id: 16397,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("find and choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Process, words: "making a process better" }, {
    what: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    from: proposed({ none: "code finds it from readings, postmortems and comparisons, so no person had it first" }, TEMPLATE_DRAFT),
    need: proposed([{ record: Goal }, { record: MetricReading }], TEMPLATE_DRAFT),
    worth: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how an improvement is tried out cheaply" }, TEMPLATE_DRAFT),
    fate: proposed({ none: "no record holds which improvements a person picked" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ImprovementOpportunities, type: "computed", place: "inside", by: ImprovementOpportunitiesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: GovernanceApproachDecision, source: E13_1_5 },
    { ref: DecisionRights, source: E13_1_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet new goals", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11138, name: "Select process improvement methodology"
// APQC PCF 8.0, element 11138, definition: "Assessing and choosing methodologies to identify, analyze, and improve existing processes within an organization to meet new goals and objective. Assess the various methodologies available such as process mapping, statistical process control, and simulation. Choose the most appropriate and effective methodology."
// Ours, printed from the slots below, name: "Make the decision about which method to improve a process by"
// Ours, printed from the slots below, definition: "Make the decision about which method to improve a process by, so that the choice about which method to improve a process by is made once, by the one who may make it, for reasons that can be read later. The question is stated by the improvement method decision. What could be chosen is stated by the improvement method decision. The options are judged by improvement opportunities, which activity 13.1.5.1 computes. What is known about each option is stated by the process record. Who may decide is stated by the decision rights record. What follows from it is stated by the improvement method decision and an improvement project request that activity 13.1.5.3 raises. It starts when the improvement opportunities record is written. It reads the improvement opportunities and process records. It is held to the decision rights record. The founder performs it. It records the improvement method decision."
export const e13_1_5_2: Element = {
  id: "13.1.5.2", level: 4, parent: E13_1_5,
  pcf_id: 11138,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ImprovementMethodDecision, words: "which method to improve a process by" }, {
    question: proposed({ decision: ImprovementMethodDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ImprovementMethodDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Process }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ImprovementMethodDecision }, { request: ImprovementProjectRequest, raised_by: E13_1_5_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ImprovementMethodDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ImprovementOpportunities, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet new goals", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16398, name: "Manage improvement projects"
// APQC PCF 8.0, element 16398, definition: "Developing and implementing a systematic approach to help the organization optimize its underlying processes in order to achieve more efficient results. Systematically gather information to clarify issues or problems. Intervene for improvements. Restructure training programs as appropriate to increase effectiveness."
// Ours, printed from the slots below, name: "Run the project for an improvement too big for daily work"
// Ours, printed from the slots below, definition: "Run the project for an improvement too big for daily work, so that an improvement too big for daily work is finished once, on time, for what was agreed. What it makes is stated by an improvement project request that activity 13.1.5.3 raises and the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the improvement opportunities record is written or the improvement method decision is taken. It reads the improvement opportunities and improvement method records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It raises an improvement project request."
export const e13_1_5_3: Element = {
  id: "13.1.5.3", level: 4, parent: E13_1_5,
  pcf_id: 16398,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Process, words: "an improvement too big for daily work" }, {
    result: proposed([{ request: ImprovementProjectRequest, raised_by: E13_1_5_3 }, { record: Project }], TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ImprovementProjectRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ImprovementOpportunities, place: "inside" },
    { record: ImprovementMethodDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve more efficient results", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16399, name: "Perform continuous improvement activities"
// APQC PCF 8.0, element 16399, definition: "Persistently implementing activities for improving business processes."
// Ours, printed from the slots below, name: "Make each change to any step of a process small enough to alter in daily work"
// Ours, printed from the slots below, definition: "Make each change to any step of a process small enough to alter in daily work, so that any step of a process small enough to alter in daily work is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record. Why it is made is stated by improvement opportunities, which activity 13.1.5.1 computes and the improvement method decision. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when a step is changed. How it is undone is stated by nothing, because no record keeps how a changed step is undone. It is approved only by the decision rights record. That it took hold is shown by the process record. It starts when the improvement opportunities record is written or the improvement method decision is taken. It reads the process, improvement opportunities and improvement method records. It is held to the decision rights record. The capabilities agent performs it. It writes the process record."
export const e13_1_5_4: Element = {
  id: "13.1.5.4", level: 4, parent: E13_1_5,
  pcf_id: 16399,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "any step of a process small enough to alter in daily work" }, {
    from_to: proposed({ record: Process }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, { decision: ImprovementMethodDecision }], TEMPLATE_DRAFT),
    touches: proposed({ record: Process }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a step is changed" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how a changed step is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ImprovementOpportunities, place: "inside" },
    { record: ImprovementMethodDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
