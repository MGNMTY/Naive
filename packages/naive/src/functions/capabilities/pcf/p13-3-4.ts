// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_3, E13_3_2_1_1, E13_3_4, E13_3_4_3, E13_3_4_5, E13_3_4_6, E13_3_4_6_1, E13_3_4_6_2, E13_3_4_6_3, E13_3_4_6_4, E13_3_4_6_6 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CapabilityTemplate, CommunicationTemplate, CompensationTemplate, CompetenceTemplate, ControlTemplate, GoalTemplate, KnowledgeTemplate, MetricTemplate, PolicyTemplate, ProcessTemplate, RelationshipTemplate, RequirementTemplate, RoleTemplate, StrategyTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EqmsAssessmentComputation = owed("eqms-assessment", "computation", "a computation with no module yet");
const QualityEvaluationComputation = owed("quality-evaluation", "computation", "a computation with no module yet");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmployeeSurvey = owed("employee-survey", "record-type", "the function views name it; its schema is not built");
const EqmsAssessment = owed("eqms-assessment", "record-type", "a derived record type with no module yet");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const QualitySupportRequest = owed("quality-support", "request", "a request kind with no module yet", "quality support");
const ReviseProcessRequest = owed("revise-process", "request", "a request kind with no module yet", "revise process");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const QualityManagementReviewDue = owed("quality-management-review-due", "trigger", "a schedule with no module yet", "the yearly management review of quality falls due");
const QualityPlanFirstAccepted = owed("quality-plan-first-accepted", "trigger", "an event with no module yet", "the quality plan is accepted for the first time");

// APQC PCF 8.0, element 17498, name: "Implement and maintain the enterprise quality management system (EQMS)"
// APQC PCF 8.0, element 17498, definition: "Establishing and administering the software that manages content and business processes for quality and compliance across the value chain. Define the quality strategy. Plan and deploy the EQMS scope, targets, and goals. Identify core process controls and metric. Develop EQMS governance. Assess the performance of EQMS. Encourage improvements in EQMS."
// Ours, printed from the slots below, name: "Keep up the system for managing quality across the business"
// Ours, printed from the slots below, definition: "Keep up the system for managing quality across the business, so that those who rely on managing quality across the business can count on it to work, and know what happens when it does not. What it does for its users is stated by the quality plan record. What it is made of is stated by the quality plan record, the process record and the postmortem record. What it is connected to is stated by a request to revise process that activity 13.3.4.3 raises and a quality support request that activity 13.3.4.6 raises. Who uses it is stated by the process record. How well it is working is seen from eqms assessment, which activity 13.3.4.5 computes. What happens when it fails is stated by nothing, because no record says what happens when the quality system itself fails. Who answers for it is stated by the quality plan record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality plan, postmortem, metric reading, obligation and goal records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan record. It raises a request to revise process and a quality support request. It computes eqms assessment."
export const e13_3_4: Element = {
  id: "13.3.4", level: 3, parent: E13_3,
  pcf_id: 17498,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: QualityPlan, words: "managing quality across the business" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    parts: proposed([{ record: QualityPlan }, { record: Process }, { record: Postmortem }], TEMPLATE_DRAFT),
    connects: proposed([{ request: ReviseProcessRequest, raised_by: E13_3_4_3 }, { request: QualitySupportRequest, raised_by: E13_3_4_6 }], TEMPLATE_DRAFT),
    users: proposed({ record: Process }, TEMPLATE_DRAFT),
    state: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    failure: proposed({ none: "no record says what happens when the quality system itself fails" }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityPlan, type: "stored", place: "inside" },
    { record: EqmsAssessment, type: "computed", place: "inside", by: EqmsAssessmentComputation },
    { record: ReviseProcessRequest, type: "stored", place: "inside" },
    { record: QualitySupportRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Values, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: QualityPlanFirstAccepted },
    { kind: "schedule", ref: QualityManagementReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17499, name: "Define the quality strategy"
// APQC PCF 8.0, element 17499, definition: "Outlining the strategy for managing enterprise quality. Define and formalize quality techniques and standards. Assign responsibilities for achieving the required quality levels. Standardize the quality maintenance procedure, tools and techniques, recording and reporting, the timing of quality maintenance activities, and the roles and responsibilities for the quality management team."
// Ours, printed from the slots below, name: "Set the strategy for quality"
// Ours, printed from the slots below, definition: "Set the strategy for quality, so that the separate choices about quality pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by nothing, because no record names the main problem that keeps quality from being better. The approach chosen is stated by the quality plan record. What it chooses not to do is stated by the values record. Why it should work is stated by nothing, because no record says why the chosen way to quality should work. Whether it works is seen from eqms assessment, which activity 13.3.4.5 computes. It is settled, and changed, only by the decision rights record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality plan and goal records. It is held to the values record. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_4_1: Element = {
  id: "13.3.4.1", level: 4, parent: E13_3_4,
  pcf_id: 17499,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: QualityPlan, words: "quality" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record names the main problem that keeps quality from being better" }, TEMPLATE_DRAFT),
    approach: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Values }, TEMPLATE_DRAFT),
    grounds: proposed({ none: "no record says why the chosen way to quality should work" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Values, source: E13_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17500, name: "Plan and deploy the EQMS scope, targets, and goals"
// APQC PCF 8.0, element 17500, definition: "Establishing and effectively deploying the scope, targets, and goals of EQMS. Define the role of EQMS through nonconformance/corrective and preventive action, compliance/audit management, risk management, failure mode and effects analysis, and statistical process control. Implement EQMS into operational activities. Define the goals and objectives that are to be achieved by the EQMS."
// Ours, printed from the slots below, name: "Set each goal for the quality system and the work it covers"
// Ours, printed from the slots below, definition: "Set each goal for the quality system and the work it covers, so that everyone working on the quality system and the work it covers can tell what is meant to become true, and whether it has. What is true once it is met is stated by the quality plan record. The figure that shows it is stated by the metric record and the quality plan record. The date it is meant for is stated by the quality plan record. Who answers for it is stated by the quality plan record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality plan, goal and metric reading records. It is held to the decision rights record. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_4_2: Element = {
  id: "13.3.4.2", level: 4, parent: E13_3_4,
  pcf_id: 17500,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: QualityPlan, words: "the quality system and the work it covers" }, {
    true_when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    measure: proposed([{ record: Metric }, { record: QualityPlan }], TEMPLATE_DRAFT),
    due: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17501, name: "Identify core EQMS processes, controls, and metrics"
// APQC PCF 8.0, element 17501, definition: "Recognizing and implementing the processes, controls, and metrics for maintenance of EQMS. Define the role of EQMS in failure mode and effects analysis, complaint handling, and advanced product quality planning. Establish the role of EQMS in evaluating metrics such as cost of quality, overall equipment effectiveness, on-time and complete shipments, percentage of products in compliance, and new product introductions."
// Ours, printed from the slots below, name: "Identify the process for work that quality depends on most"
// Ours, printed from the slots below, definition: "Identify the process for work that quality depends on most, so that work that quality depends on most comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the quality plan record. What comes out is stated by the process record. Whether it goes right is seen from eqms assessment, which activity 13.3.4.5 computes. Who answers for it is stated by the process record. Its other object is the controls on work that quality depends on most, so that a mistake or a fraud in work that quality depends on most is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the quality plan record and the process record. It is performed by the quality plan record. When it runs is stated by the quality plan record. That it ran is shown by quality evaluation, which task 13.3.2.1.1 computes. What follows when it fails is stated by the postmortem record. Its other object is each metric of work that quality depends on most, so that how work that quality depends on most is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the quality plan record is written. It reads the quality plan and postmortem records. It is held to the values and decision rights records. The capabilities agent performs it. It raises a request to revise process."
export const e13_3_4_3: Element = {
  id: "13.3.4.3", level: 4, parent: E13_3_4,
  pcf_id: 17501,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "work that quality depends on most" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ControlTemplate, { of: QualityPlan, words: "work that quality depends on most" }, {
      risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      check: proposed([{ record: QualityPlan }, { record: Process }], TEMPLATE_DRAFT),
      by: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
      failed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    }),
    objectOf(MetricTemplate, { of: Metric, words: "work that quality depends on most" }, {
      question: proposed({ record: Metric }, TEMPLATE_DRAFT),
      measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
      calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
      latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
      target: proposed({ record: Metric }, TEMPLATE_DRAFT),
      owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ReviseProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17502, name: "Develop and document EQMS policies, procedures, standards, and measures"
// APQC PCF 8.0, element 17502, definition: "Setting the process limits. Gather required information. Align with other documents and processes. Define the document structure."
// Ours, printed from the slots below, name: "Write the policy on quality"
// Ours, printed from the slots below, definition: "Write the policy on quality, so that every case of quality is decided the same way, without asking each time. The rules are stated by the quality plan record. Whom and what they bind is stated by the quality plan record. The figures it fixes are stated by the quality plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from quality evaluation, which task 13.3.2.1.1 computes and the postmortem record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the design says a yearly review, but no record holds its date. Its other object is the process for following the quality policy, so that following the quality policy comes out the same way each time, whoever does the work. What starts it is stated by the quality plan record. What it takes in is stated by the quality plan record. The steps are stated by the quality plan record. The rules it is held to are stated by the quality plan record and the obligation record. What comes out is stated by the quality plan record. Whether it goes right is seen from eqms assessment, which activity 13.3.4.5 computes. Who answers for it is stated by the quality plan record. Its other object is each requirement of work done under the quality policy, so that whoever makes work done under the quality policy, and whoever checks it, mean the same thing by done. What must hold is stated by the quality plan record. Where it comes from is stated by the obligation record and the values record. What must meet it is stated by the process record. By when it must hold is stated by the quality plan record. That it holds is shown by quality evaluation, which task 13.3.2.1.1 computes. It is changed or dropped only by the decision rights record. Its other object is each metric of the keeping of the quality policy, so that how the keeping of the quality policy is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the quality plan record. What is measured is stated by the quality plan record. It is worked out by the quality plan record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the quality plan record. Who answers for it is stated by the quality plan record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality plan and obligation records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_4_4: Element = {
  id: "13.3.4.4", level: 4, parent: E13_3_4,
  pcf_id: 17502,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: QualityPlan, words: "quality" }, {
    rules: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    binds: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, { record: Postmortem }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the design says a yearly review, but no record holds its date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: QualityPlan, words: "following the quality policy" }, {
      start: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      uses: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      steps: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      rules: proposed([{ record: QualityPlan }, { record: Obligation }], TEMPLATE_DRAFT),
      result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      watched: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
      owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    }),
    objectOf(RequirementTemplate, { of: QualityPlan, words: "work done under the quality policy" }, {
      must_hold: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      asked_by: proposed([{ record: Obligation }, { record: Values }], TEMPLATE_DRAFT),
      met_by: proposed({ record: Process }, TEMPLATE_DRAFT),
      due: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      check: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
    objectOf(MetricTemplate, { of: QualityPlan, words: "the keeping of the quality policy" }, {
      question: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      measured: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      calculation: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
      target: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
      owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Values, source: E13_3_4 },
    { ref: DecisionRights, source: E13_3_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17503, name: "Assess the EQMS performance"
// APQC PCF 8.0, element 17503, definition: "Benchmarking current performance in quality metrics that span across the value chain. Identify gaps in performance as compared to industry peers. Identify and implement complementary EQMS capabilities. Enable a continuous improvement environment."
// Ours, printed from the slots below, name: "Make the assessment of the quality system as a whole"
// Ours, printed from the slots below, definition: "Make the assessment of the quality system as a whole, so that whether the quality system as a whole is good enough is known from evidence, and something is done about it. What is looked at is stated by the quality plan record and the postmortem record. It is held against the goal record and the quality plan record. The evidence is stated by the metric reading record and the postmortem record. What was found is stated by eqms assessment, which activity 13.3.4.5 computes. Who judges is stated by the decision rights record. What is done about it is stated by a request to revise process that activity 13.3.4.3 raises and a quality support request that activity 13.3.4.6 raises. It starts when the quality plan record is written. It reads the quality plan, postmortem, metric reading and goal records. It is held to the values and decision rights records. The capabilities agent performs it. It computes eqms assessment."
export const e13_3_4_5: Element = {
  id: "13.3.4.5", level: 4, parent: E13_3_4,
  pcf_id: 17503,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.67), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: EqmsAssessment, words: "the quality system as a whole" }, {
    of: proposed([{ record: QualityPlan }, { record: Postmortem }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: QualityPlan }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: MetricReading }, { record: Postmortem }], TEMPLATE_DRAFT),
    found: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed([{ request: ReviseProcessRequest, raised_by: E13_3_4_3 }, { request: QualitySupportRequest, raised_by: E13_3_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EqmsAssessment, type: "computed", place: "inside", by: EqmsAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17504, name: "Create environment and capability for EQMS improvement(s)"
// APQC PCF 8.0, element 17504, definition: "Rewarding excellence in quality. Create and maintain quality partnerships. Maintain talent capabilities and competencies. Incorporate EQMS messaging into communication channels. Transfer proven EQMS methods. Consider factors such as EQMS reviews and gap assessments and the alignment and compatibility of business processes and quality. Adopt Lean principles."
// Ours, printed from the slots below, name: "Build the capability for improving the quality system"
// Ours, printed from the slots below, definition: "Build the capability for improving the quality system, so that the business can do what improving the quality system asks of it when it is needed. What it lets the business do is stated by the quality plan record. How well it can do it today is stated by eqms assessment, which activity 13.3.4.5 computes. How well it needs to is stated by the quality plan record. It rests on a quality support request that activity 13.3.4.6 raises. What the shortfall costs is stated by nothing, because no record says what it costs when the quality system does not improve. Who answers for it is stated by the decision rights record. It starts when the quality plan record is written or the eqms assessment record is written. It reads the quality plan, postmortem, metric reading and eqms assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6: Element = {
  id: "13.3.4.6", level: 4, parent: E13_3_4,
  pcf_id: 17504,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: QualitySupportRequest, words: "improving the quality system" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    level: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    needed: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    rests_on: proposed({ request: QualitySupportRequest, raised_by: E13_3_4_6 }, TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when the quality system does not improve" }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: EqmsAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17505, name: "Reward quality excellence"
// APQC PCF 8.0, element 17505, definition: "Provisioning rewards for achieving quality excellence. Provide monetary and nonmonetary rewards such as compensation, vacations, gift cards, and reimbursements to employees in in recognition of their services, efforts, and achievements in quality excellence."
// Ours, printed from the slots below, name: "Ask for the compensation for outstanding quality"
// Ours, printed from the slots below, definition: "Ask for the compensation for outstanding quality, so that people are paid fairly and on time for outstanding quality, in a way the business can afford. Who receives it is stated by a quality support request that task 13.3.4.6.1 raises. What is given, and how much, is stated by a quality support request that task 13.3.4.6.1 raises. What earns it is stated by the metric reading record and eqms assessment, which activity 13.3.4.5 computes. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when a reward for quality is given. It is approved only by the decision rights record. It starts when the quality plan record is written or the eqms assessment record is written. It reads the metric reading and eqms assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_1: Element = {
  id: "13.3.4.6.1", level: 5, parent: E13_3_4_6,
  pcf_id: 17505,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: QualitySupportRequest, words: "outstanding quality" }, {
    who: proposed({ request: QualitySupportRequest, raised_by: E13_3_4_6_1 }, TEMPLATE_DRAFT),
    what: proposed({ request: QualitySupportRequest, raised_by: E13_3_4_6_1 }, TEMPLATE_DRAFT),
    for: proposed([{ record: MetricReading }, { computed: EqmsAssessmentComputation, from: E13_3_4_5 }], TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a reward for quality is given" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: EqmsAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17506, name: "Create and maintain quality partnerships"
// APQC PCF 8.0, element 17506, definition: "Establishing and maintaining partnerships with third-party sources to achieve quality excellence. Source and evaluate third-party sources both public and private to ensure that the most effective and efficient partnerships are formed."
// Ours, printed from the slots below, name: "Build the relationship with outside partners who help raise quality"
// Ours, printed from the slots below, definition: "Build the relationship with outside partners who help raise quality, so that outside partners who help raise quality and the business both keep getting what they stay for. The other side is stated by the relationship record and the partner record. What the business gets from it is stated by the partner record and a quality support request that task 13.3.4.6.2 raises. What the business owes them is stated by the partner record. Who speaks to them, and how often, is stated by the partner record. What has passed between them is stated by the relationship record. How it stands now is seen from nothing, because no record says how a quality partnership stands today. It starts when the quality plan record is written or the eqms assessment record is written. It reads the quality plan and eqms assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_2: Element = {
  id: "13.3.4.6.2", level: 5, parent: E13_3_4_6,
  pcf_id: 17506,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "outside partners who help raise quality" }, {
    party: proposed([{ record: Relationship }, { record: Partner }], TEMPLATE_DRAFT),
    gives: proposed([{ record: Partner }, { request: QualitySupportRequest, raised_by: E13_3_4_6_2 }], TEMPLATE_DRAFT),
    owed: proposed({ record: Partner }, TEMPLATE_DRAFT),
    contact: proposed({ record: Partner }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ none: "no record says how a quality partnership stands today" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: EqmsAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve quality excellence", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17507, name: "Maintain talent capabilities and competencies"
// APQC PCF 8.0, element 17507, definition: "Maintaining a common denominator for the competency level within the organization's talent circle. Conduct training sessions, skill development activities, and quality excellence activities to ensure that the resources of the organization are competent enough and have the capabilities to achieve the required level of quality."
// Ours, printed from the slots below, name: "Keep up each competence of the people quality depends on"
// Ours, printed from the slots below, definition: "Keep up each competence of the people quality depends on, so that the business knows what the people quality depends on can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record. The result it reaches is stated by the quality plan record. It has been shown by the skill record and the training record. What keeps others from copying it is stated by nothing, because no record says what keeps others from copying these skills. It rests on the people record and the training record. It is kept up by a quality support request that task 13.3.4.6.3 raises and the training plan record. It starts when the quality plan record is written or the eqms assessment record is written. It reads the quality plan and eqms assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_3: Element = {
  id: "13.3.4.6.3", level: 5, parent: E13_3_4_6,
  pcf_id: 17507,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.68), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompetenceTemplate, { of: Skill, words: "the people quality depends on" }, {
    holder: proposed({ record: Skill }, TEMPLATE_DRAFT),
    result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Skill }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "no record says what keeps others from copying these skills" }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: People }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    upkeep: proposed([{ request: QualitySupportRequest, raised_by: E13_3_4_6_3 }, { record: TrainingPlan }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: EqmsAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the resources of the organization are competent enough", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17508, name: "Incorporate EQMS messaging into communication channels"
// APQC PCF 8.0, element 17508, definition: "Assimilating all the communication related to the EQMS into the organization's already established communication channels."
// Ours, printed from the slots below, name: "Add the communication about the quality system"
// Ours, printed from the slots below, definition: "Add the communication about the quality system, so that the people the quality system matters to know what they need to know, in time to use it. Whom it is for is stated by nothing, because no record says who inside the business must hear about the quality system. What it says is stated by the quality plan record. In whose name it is sent is stated by the quality plan record. Where and when it reaches them is stated by a quality support request that task 13.3.4.6.4 raises. What it changed is seen from the employee survey record. It goes out only once approved by the decision rights record. It starts when the quality plan record is written or the eqms assessment record is written. It reads the quality plan record. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_4: Element = {
  id: "13.3.4.6.4", level: 5, parent: E13_3_4_6,
  pcf_id: 17508,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("add", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: QualityPlan, words: "the quality system" }, {
    audience: proposed({ none: "no record says who inside the business must hear about the quality system" }, TEMPLATE_DRAFT),
    message: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    sender: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    channel: proposed({ request: QualitySupportRequest, raised_by: E13_3_4_6_4 }, TEMPLATE_DRAFT),
    effect: proposed({ record: EmployeeSurvey }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: QualityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17509, name: "Assure independent EQMS management access to appropriate authority in the organization"
// APQC PCF 8.0, element 17509, definition: "Ensuring EQMS access to the person in charge of the quality management process. Establish who has the authority to manage the EQMS. Ensure access of EQMS to only the person(s) in authority."
// Ours, printed from the slots below, name: "Protect each role in an independent quality system"
// Ours, printed from the slots below, definition: "Protect each role in an independent quality system, so that every part of an independent quality system has one holder who knows it is theirs. What its holder answers for is stated by the quality plan record. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by the skill record. Who holds it is stated by the quality plan record. Who oversees it is stated by the people record and the decision rights record. Who stands in is stated by nothing, because no record names who stands in for the person who runs the quality system. It starts when the quality plan record is written or the eqms assessment record is written. It reads the quality plan record. It is held to the decision rights record. The founder performs it."
export const e13_3_4_6_5: Element = {
  id: "13.3.4.6.5", level: 5, parent: E13_3_4_6,
  pcf_id: 17509,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("protect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: QualityPlan, words: "an independent quality system" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ record: Skill }, TEMPLATE_DRAFT),
    holder: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    reports_to: proposed([{ record: People }, { record: DecisionRights }], TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for the person who runs the quality system" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design calls this a governance decision, and lists no such decision among the outputs of the quality management system"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: QualityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_3_4_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17510, name: "Transfer proven EQMS methods"
// APQC PCF 8.0, element 17510, definition: "Recording and transferring the best practices and proven methods associated with enterprise quality management systems (EQMS) that can be leveraged in improving the organization's framework. Record proven methodologies and approaches with the objective of communicating them for upgrading, refining, and enhancing the organization's systems."
// Ours, printed from the slots below, name: "Pass on the knowledge about ways to raise quality that have been proven"
// Ours, printed from the slots below, definition: "Pass on the knowledge about ways to raise quality that have been proven, so that what was learned about ways to raise quality that have been proven is used by those who were not there. What was learned is stated by the postmortem record and a quality support request that task 13.3.4.6.6 raises. That it is so is shown by eqms assessment, which activity 13.3.4.5 computes. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when the quality plan record is written or the eqms assessment record is written. It reads the postmortem and eqms assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_6: Element = {
  id: "13.3.4.6.6", level: 5, parent: E13_3_4_6,
  pcf_id: 17510,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: QualitySupportRequest, words: "ways to raise quality that have been proven" }, {
    learned: proposed([{ record: Postmortem }, { request: QualitySupportRequest, raised_by: E13_3_4_6_6 }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: EqmsAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
