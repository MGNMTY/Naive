// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_2_3_5, E6_5, E6_5_1_3, E6_5_2, E6_5_2_2, E6_5_2_3 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_4_1, E13_4_4, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_1_1, E3_3_5, E3_3_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_2_2, E2_2_3 } from "../../products/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, FeedbackTemplate, IdeaTemplate, IssueTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ComplaintAnalysisComputation = owed("complaint-analysis", "computation", "a computation with no module yet");
const ComplaintSatisfactionComputation = owed("complaint-satisfaction", "computation", "a computation with no module yet");
const QuestionClusterComputation = owed("question-cluster", "computation", "a computation with no module yet");
const OneDecisionPerClusterPerRoundControl = owed("one-decision-per-cluster-per-round", "control", "a rule the function views name, with no module yet", "rule that a cluster gets one decision in a round");
const AnswerClusterDecision = owed("answer-cluster", "decision", "a decision kind with no module yet", "answer cluster");
const ComplaintAnalysis = owed("complaint-analysis", "record-type", "a derived record type with no module yet");
const ComplaintSatisfaction = owed("complaint-satisfaction", "record-type", "a derived record type with no module yet");
const QuestionCluster = owed("question-cluster", "record-type", "a derived record type with no module yet");
const AnswerClusterRequestRequest = owed("answer-cluster-request", "request", "a request kind with no module yet", "answer cluster");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ComplaintClosed = owed("complaint-closed", "trigger", "an event with no module yet", "a complaint closes");
const ReviewWindowRolled = owed("review-window-rolled", "trigger", "a schedule with no module yet", "the review window rolls over");

// APQC PCF 8.0, element 10402, name: "Measure customer satisfaction with customer- complaint handling and resolution"
// APQC PCF 8.0, element 10402, definition: "Measuring the satisfaction level of customers as pertains to how their complaints are handled and resolved. This process element requires the organization to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention. The feedback received can be used to develop concepts for new opportunities to boost the level of customer satisfaction."
// Ours, printed from the slots below, name: "Track each metric of satisfaction with the way complaints are handled"
// Ours, printed from the slots below, definition: "Track each metric of satisfaction with the way complaints are handled, so that how satisfaction with the way complaints are handled is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the survey response record and the support case record. It is worked out by the metric record. The latest reading is complaint satisfaction, which activity 6.5.2.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a complaint closes or the review window rolls over. It reads the support case, survey response, support policy and complaint analysis records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey and survey response records. It records the answer cluster decision. It computes complaint satisfaction and question cluster."
export const e6_5_2: Element = {
  id: "6.5.2", level: 3, parent: E6_5,
  pcf_id: 10402,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: SurveyResponse, words: "satisfaction with the way complaints are handled" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SurveyResponse }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: ComplaintSatisfaction, type: "computed", place: "inside", by: ComplaintSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ComplaintClosed },
    { kind: "schedule", ref: ReviewWindowRolled },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E3_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E11_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 11236, name: "Solicit customer feedback on complaint handling and resolution"
// APQC PCF 8.0, element 11236, definition: "Requesting customer feedback on the process of handling and resolving customer complaints. Obtain information about the effectiveness and performance of the customer complaint handling process from the customers through various means (e.g., online and by phone)."
// Ours, printed from the slots below, name: "Ask for the feedback on the handling of a customer's complaint"
// Ours, printed from the slots below, definition: "Ask for the feedback on the handling of a customer's complaint, so that what people think of the handling of a customer's complaint changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by complaint satisfaction, which activity 6.5.2.2 computes. What was done with it is stated by the answer cluster decision. It starts when a complaint closes or the review window rolls over. It reads the support case record. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_2_1: Element = {
  id: "6.5.2.1", level: 4, parent: E6_5_2,
  pcf_id: 11236,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "the handling of a customer's complaint" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11237, name: "Analyze customer complaint data and identify improvement opportunities"
// APQC PCF 8.0, element 11237, definition: "Examining the information obtained through handling and resolving complaints for development/improvement opportunities. Categorize the customer complaints data on the basis of speed, accuracy, courtesy, price, product choice, availability, hours, location, etc. Determine complaint patterns in order to diagnose areas needing enhancement."
// Ours, printed from the slots below, name: "Make the assessment of complaint handling in the eyes of customers"
// Ours, printed from the slots below, definition: "Make the assessment of complaint handling in the eyes of customers, so that whether complaint handling in the eyes of customers is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record and the survey response record. It is held against the support policy record and the metric record. The evidence is stated by the survey response record and complaint analysis, which activity 6.2.3.5 computes. What was found is stated by complaint satisfaction, which activity 6.5.2.2 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by nothing, because no record says what follows when customers rate complaint handling low. Its other object is each idea for handling complaints better, so that a good idea for handling complaints better is not lost, and a weak one is dropped early. The thing itself is stated by nothing, because no record holds an idea for a better way to handle complaints. Who had it is stated by the survey response record. The need it would meet is stated by complaint analysis, which activity 6.2.3.5 computes and complaint satisfaction, which activity 6.5.2.2 computes. What it could be worth is stated by complaint satisfaction, which activity 6.5.2.2 computes. The cheapest way to find out is stated by nothing, because no record says how to try a better way out first. Whether it is taken up, kept or dropped is stated by nothing, because no record says which ideas were taken up. It starts when the survey response record is written. It reads the survey response, support case and complaint analysis records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It computes complaint satisfaction."
export const e6_5_2_2: Element = {
  id: "6.5.2.2", level: 4, parent: E6_5_2,
  pcf_id: 11237,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SurveyResponse, words: "complaint handling in the eyes of customers" }, {
    of: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SurveyResponse }, { computed: ComplaintAnalysisComputation, from: E6_2_3_5 }], TEMPLATE_DRAFT),
    found: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when customers rate complaint handling low" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IdeaTemplate, { of: ComplaintAnalysis, words: "handling complaints better" }, {
      what: proposed({ none: "no record holds an idea for a better way to handle complaints" }, TEMPLATE_DRAFT),
      from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
      need: proposed([{ computed: ComplaintAnalysisComputation, from: E6_2_3_5 }, { computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }], TEMPLATE_DRAFT),
      worth: proposed({ computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, TEMPLATE_DRAFT),
      test: proposed({ none: "no record says how to try a better way out first" }, TEMPLATE_DRAFT),
      fate: proposed({ none: "no record says which ideas were taken up" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ComplaintSatisfaction, type: "computed", place: "inside", by: ComplaintSatisfactionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("diagnose areas needing enhancement", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11689, name: "Identify common customer complaints"
// APQC PCF 8.0, element 11689, definition: "Determining complaint patterns in order to identify common issues. Document common problems for correction."
// Ours, printed from the slots below, name: "Identify each issue with anything many customers complain about"
// Ours, printed from the slots below, definition: "Identify each issue with anything many customers complain about, so that what has gone wrong with anything many customers complain about is put right, and does not come back. What went wrong is stated by question cluster, which activity 6.5.2.3 computes. Whom it harms, and how badly, is stated by question cluster, which activity 6.5.2.3 computes and the support case record. Why it happened is stated by the support case record and complaint analysis, which activity 6.2.3.5 computes. What puts it right is stated by the answer cluster decision. Who answers for it is stated by a request to answer cluster that activity 6.5.1.3 raises. That it is over is shown by question cluster, which activity 6.5.2.3 computes. It starts when a complaint closes or the review window rolls over. It reads the support case, support policy and complaint analysis records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It records the answer cluster decision. It computes question cluster."
export const e6_5_2_3: Element = {
  id: "6.5.2.3", level: 4, parent: E6_5_2,
  pcf_id: 11689,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "anything many customers complain about" }, {
    what: proposed({ computed: QuestionClusterComputation, from: E6_5_2_3 }, TEMPLATE_DRAFT),
    harmed: proposed([{ computed: QuestionClusterComputation, from: E6_5_2_3 }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { computed: ComplaintAnalysisComputation, from: E6_2_3_5 }], TEMPLATE_DRAFT),
    fix: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
    owner: proposed({ request: AnswerClusterRequestRequest, raised_by: E6_5_1_3 }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: QuestionClusterComputation, from: E6_5_2_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_5_2 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("identify common issues", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
