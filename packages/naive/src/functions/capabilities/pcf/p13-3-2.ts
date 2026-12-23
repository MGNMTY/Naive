// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_5, E13_3, E13_3_2, E13_3_2_1, E13_3_2_1_1, E13_3_2_1_2, E13_3_2_2, E13_3_2_2_1, E13_3_2_2_2, E13_3_3, E13_4_1, E13_4_4, E13_8_10, E13_8_11 } from "./handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ClassificationTemplate, ControlTemplate, DecisionTemplate, IdeaTemplate, InformationTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DataModel } from "../../../records/types/data-model.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const QualityEvaluationComputation = owed("quality-evaluation", "computation", "a computation with no module yet");
const DispositionDecision = owed("disposition", "decision", "a decision kind with no module yet", "disposition of a test result");
const QualityEvaluation = owed("quality-evaluation", "record-type", "a derived record type with no module yet");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const QualitySampleDue = owed("quality-sample-due", "trigger", "a schedule with no module yet", "a sample in the sampling plan falls due");
const ReleaseDeployed = owed("release-deployed", "trigger", "an event with no module yet", "a release is deployed");

// APQC PCF 8.0, element 17482, name: "Evaluate performance to requirements"
// APQC PCF 8.0, element 17482, definition: "Analyzing if the performance of the quality plan has achieved the estimated and desired requirements. Conduct tests against the quality plan. Assess the results of these tests."
// Ours, printed from the slots below, name: "Make the assessment of the quality of a product or a process"
// Ours, printed from the slots below, definition: "Make the assessment of the quality of a product or a process, so that whether the quality of a product or a process is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the process record. It is held against the quality plan record. The evidence is stated by the metric reading record, the bug record and the support case record. What was found is stated by quality evaluation, which task 13.3.2.1.1 computes. Who judges is stated by the decision rights record. What is done about it is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan, metric reading, bug and support case records. It is held to the quality plan record. The capabilities agent performs it. It records the disposition of a test result decision. It computes quality evaluation."
export const e13_3_2: Element = {
  id: "13.3.2", level: 3, parent: E13_3,
  pcf_id: 17482,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "the quality of a product or a process" }, {
    of: proposed([{ record: Product }, { record: Process }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MetricReading }, { record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation },
    { record: DispositionDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: QualityPlan, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: QualitySampleDue },
    { kind: "event", ref: ReleaseDeployed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E12_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 17483, name: "Test against quality plan"
// APQC PCF 8.0, element 17483, definition: "Examining the quality of organizational processes. Conduct tests. Collect information and data. Record the results of these tests. Determine the dispositions of the test results."
// Ours, printed from the slots below, name: "Run the assessment of a sample tested against the quality plan"
// Ours, printed from the slots below, definition: "Run the assessment of a sample tested against the quality plan, so that whether a sample tested against the quality plan is good enough is known from evidence, and something is done about it. What is looked at is stated by the quality plan record. It is held against the quality plan record. The evidence is stated by the metric reading record. What was found is stated by quality evaluation, which task 13.3.2.1.1 computes and quality evaluation, which task 13.3.2.1.2 computes. Who judges is stated by nothing, because code compares the result with the quality plan, and no person judges it. What is done about it is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan and metric reading records. It is held to the quality plan record. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_1: Element = {
  id: "13.3.2.1", level: 4, parent: E13_3_2,
  pcf_id: 17483,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "a sample tested against the quality plan" }, {
    of: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    found: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, { computed: QualityEvaluationComputation, from: E13_3_2_1_2 }], TEMPLATE_DRAFT),
    by: proposed({ none: "code compares the result with the quality plan, and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17484, name: "Conduct test and collect data"
// APQC PCF 8.0, element 17484, definition: "Evaluating quality performance through periodic or episodic testing against the established standards for quality characteristics. For periodic testing, design a schedule with sufficient time to make any required adjustments to the process or system to maintain the desired level of quality. For episodic testing, conduct a test whenever a known non-conformance or fault occurs, which results in outputs or outcomes known to be unsatisfactory to performance requirements."
// Ours, printed from the slots below, name: "Run the controls on a sample that is due for testing"
// Ours, printed from the slots below, definition: "Run the controls on a sample that is due for testing, so that a mistake or a fraud in a sample that is due for testing is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the quality plan record. It is performed by the quality plan record. When it runs is stated by the quality plan record. That it ran is shown by the metric reading record and quality evaluation, which task 13.3.2.1.1 computes. What follows when it fails is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan and metric reading records. It is held to the quality plan record. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_1_1: Element = {
  id: "13.3.2.1.1", level: 5, parent: E13_3_2_1,
  pcf_id: 17484,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.4), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: QualityEvaluation, words: "a sample that is due for testing" }, {
    risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MetricReading }, { computed: QualityEvaluationComputation, from: E13_3_2_1_1 }], TEMPLATE_DRAFT),
    failed: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17485, name: "Record result(s)"
// APQC PCF 8.0, element 17485, definition: "Maintaining and recording the results of Test against the quality plan [17483] electronically and in standard formats. Assign ownership to a designated function or role."
// Ours, printed from the slots below, name: "Record the information about each test result"
// Ours, printed from the slots below, definition: "Record the information about each test result, so that anyone who may see it can rely on what is on record about each test result. What it says is stated by quality evaluation, which task 13.3.2.1.2 computes. Where it comes from is stated by the metric reading record and quality evaluation, which task 13.3.2.1.1 computes. What it is used for is stated by the disposition of a test result decision. That it is right is shown by nothing, because no record says how a stored test result is checked again. Who may see and change it is stated by the data model record. How long it is kept is stated by nothing, because no record says how long a test result is kept. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan and metric reading records. It is held to the quality plan record. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_1_2: Element = {
  id: "13.3.2.1.2", level: 5, parent: E13_3_2_1,
  pcf_id: 17485,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.69), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: QualityEvaluation, words: "each test result" }, {
    holds: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { computed: QualityEvaluationComputation, from: E13_3_2_1_1 }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says how a stored test result is checked again" }, TEMPLATE_DRAFT),
    access: proposed({ record: DataModel }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a test result is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17486, name: "Determine disposition of result(s)"
// APQC PCF 8.0, element 17486, definition: "Deciding whether to take any additional actions based on the results of quality tests. Initiate a quarantine disposition and relocated inventory, scrap workflow item and scrap transaction, rework operation, net-able and nonnet-able items, and the activity list."
// Ours, printed from the slots below, name: "Make the classification of test results"
// Ours, printed from the slots below, definition: "Make the classification of test results, so that two people put the same test results in the same group. The groups are stated by the quality plan record. Which group is part of which is stated by nothing, because a result either meets the plan or does not, and neither group is part of the other. What puts a thing in a group is stated by the quality plan record. Who relies on it is stated by the disposition of a test result decision. It is changed only by the decision rights record. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan and quality evaluation records. It is held to the quality plan record. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_1_3: Element = {
  id: "13.3.2.1.3", level: 5, parent: E13_3_2_1,
  pcf_id: 17486,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: QualityEvaluation, words: "test results" }, {
    groups: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    order: proposed({ none: "a result either meets the plan or does not, and neither group is part of the other" }, TEMPLATE_DRAFT),
    test: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    used_by: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17487, name: "Assess results of tests"
// APQC PCF 8.0, element 17487, definition: "Assessing the significance of the sample. Summarize the results of the test. Recommend improvement actions. Decide what steps to take next."
// Ours, printed from the slots below, name: "Make the assessment of the outcome of a round of quality tests"
// Ours, printed from the slots below, definition: "Make the assessment of the outcome of a round of quality tests, so that whether the outcome of a round of quality tests is good enough is known from evidence, and something is done about it. What is looked at is stated by quality evaluation, which task 13.3.2.1.2 computes. It is held against the quality plan record. The evidence is stated by quality evaluation, which task 13.3.2.1.2 computes, the bug record and the support case record. What was found is stated by quality evaluation, which task 13.3.2.2.2 computes. Who judges is stated by the decision rights record. What is done about it is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan, quality evaluation, bug and support case records. It is held to the quality plan record. The capabilities agent performs it. It records the disposition of a test result decision. It computes quality evaluation."
export const e13_3_2_2: Element = {
  id: "13.3.2.2", level: 4, parent: E13_3_2,
  pcf_id: 17487,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "the outcome of a round of quality tests" }, {
    of: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, { record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation },
    { record: DispositionDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17488, name: "Assess sample significance"
// APQC PCF 8.0, element 17488, definition: "Assessing the significance of the sample chosen for the test in order to determine whether or not the sample is representative of the larger output or outcome. Determine if the sample meets or does not meet the requirements. Identify the conditions for acceptance, rejection, remediation, and prevention."
// Ours, printed from the slots below, name: "Make the assessment of a sample as a stand-in for everything it was taken from"
// Ours, printed from the slots below, definition: "Make the assessment of a sample as a stand-in for everything it was taken from, so that whether a sample as a stand-in for everything it was taken from is good enough is known from evidence, and something is done about it. What is looked at is stated by the quality plan record and quality evaluation, which task 13.3.2.1.1 computes. It is held against the quality plan record. The evidence is stated by quality evaluation, which task 13.3.2.1.2 computes. What was found is stated by quality evaluation, which task 13.3.2.2.1 computes. Who judges is stated by nothing, because code compares the result with the quality plan, and no person judges it. What is done about it is stated by nothing, because no record says what follows when a sample turns out too small or one-sided. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality plan and quality evaluation records. It is held to the quality plan record. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_2_1: Element = {
  id: "13.3.2.2.1", level: 5, parent: E13_3_2_2,
  pcf_id: 17488,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "a sample as a stand-in for everything it was taken from" }, {
    of: proposed([{ record: QualityPlan }, { computed: QualityEvaluationComputation, from: E13_3_2_1_1 }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    found: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares the result with the quality plan, and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when a sample turns out too small or one-sided" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17489, name: "Summarize result(s)"
// APQC PCF 8.0, element 17489, definition: "Outlining the major facts and figures of the quality test results in order to provide insights and information. Use charts, tables, statistical test results, and written findings and conclusions in a summary of results."
// Ours, printed from the slots below, name: "Write the report on a finished round of quality tests"
// Ours, printed from the slots below, definition: "Write the report on a finished round of quality tests, so that its readers know how a finished round of quality tests stands, and can trust the figures without asking again. Who reads it is stated by the decision rights record. What they decide with it is stated by the disposition of a test result decision. The period it covers is stated by the quality plan record. What it says is stated by quality evaluation, which task 13.3.2.2.2 computes. Its figures come from quality evaluation, which task 13.3.2.1.2 computes. When it is due is stated by the quality plan record. Who stands behind it is stated by nothing, because code sums up the results, and no person signs the summary. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality evaluation record. It is held to the quality plan record. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_2_2: Element = {
  id: "13.3.2.2.2", level: 5, parent: E13_3_2_2,
  pcf_id: 17489,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.67), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: QualityEvaluation, words: "a finished round of quality tests" }, {
    readers: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    decides: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    content: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, TEMPLATE_DRAFT),
    source: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    due: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    signed_by: proposed({ none: "code sums up the results, and no person signs the summary" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: QualityEvaluation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("provide insights", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17490, name: "Recommend actions"
// APQC PCF 8.0, element 17490, definition: "Recommending measures for improvement. Assess the summarized results to identify areas which can be improved. Suggest actions to management for improving the quality plan basis on the results of the tests."
// Ours, printed from the slots below, name: "Propose each idea for putting right a failed quality test"
// Ours, printed from the slots below, definition: "Propose each idea for putting right a failed quality test, so that a good idea for putting right a failed quality test is not lost, and a weak one is dropped early. The thing itself is stated by the disposition of a test result decision. Who had it is stated by the disposition of a test result decision. The need it would meet is stated by quality evaluation, which task 13.3.2.2.2 computes, the support case record and the bug record. What it could be worth is stated by nothing, because no record says what putting a failed test right is worth. The cheapest way to find out is stated by nothing, because no record says how a proposed answer is tried out cheaply. Whether it is taken up, kept or dropped is stated by the disposition of a test result decision. It starts when the quality evaluation record is written. It reads the quality evaluation, bug and support case records. It is held to the quality plan record. The capabilities agent performs it. It records the disposition of a test result decision."
export const e13_3_2_2_3: Element = {
  id: "13.3.2.2.3", level: 5, parent: E13_3_2_2,
  pcf_id: 17490,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.43), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: DispositionDecision, words: "putting right a failed quality test" }, {
    what: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    from: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    need: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    worth: proposed({ none: "no record says what putting a failed test right is worth" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a proposed answer is tried out cheaply" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispositionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityEvaluation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify areas which can be improved", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17491, name: "Decide next steps"
// APQC PCF 8.0, element 17491, definition: "Selecting the subsequent actions that the organization can adopt for improving the enterprise quality. Select measures and recommended actions for managing the enterprise quality."
// Ours, printed from the slots below, name: "Make the decision about what to do after a quality test"
// Ours, printed from the slots below, definition: "Make the decision about what to do after a quality test, so that the choice about what to do after a quality test is made once, by the one who may make it, for reasons that can be read later. The question is stated by the disposition of a test result decision. What could be chosen is stated by the disposition of a test result decision. The options are judged by the quality plan record. What is known about each option is stated by quality evaluation, which task 13.3.2.2.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the disposition of a test result decision and the postmortem record. It starts when the quality evaluation record is written. It reads the quality evaluation and disposition of a test result records. It is held to the quality plan record. The founder performs it. It records the disposition of a test result decision."
export const e13_3_2_2_4: Element = {
  id: "13.3.2.2.4", level: 5, parent: E13_3_2_2,
  pcf_id: 17491,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: DispositionDecision, words: "what to do after a quality test" }, {
    question: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: DispositionDecision }, { record: Postmortem }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispositionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityEvaluation, place: "inside" },
    { record: DispositionDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
