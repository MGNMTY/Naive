// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_5, E6_5_1, E6_5_1_2, E6_5_1_3 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_4_1, E13_4_4, E13_8_6, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E8_7_2 } from "../../it/pcf/handles.ts";
import { E3_1_1, E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_7, E1_2_8, E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, FeedbackTemplate, IdeaTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const QuestionClusterComputation = owed("question-cluster", "computation", "a computation with no module yet");
const OneDecisionPerClusterPerRoundControl = owed("one-decision-per-cluster-per-round", "control", "a rule the function views name, with no module yet", "rule that a cluster gets one decision in a round");
const AnswerClusterDecision = owed("answer-cluster", "decision", "a decision kind with no module yet", "answer cluster");
const HandlingSatisfaction = owed("handling-satisfaction", "record-type", "a derived record type with no module yet");
const HelpArticle = owed("help-article", "record-type", "the function views name it; its schema is not built");
const QuestionCluster = owed("question-cluster", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const AnswerClusterRequestRequest = owed("answer-cluster-request", "request", "a request kind with no module yet", "answer cluster");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const QuestionClusterCrossedLine = owed("question-cluster-crossed-line", "trigger", "an event with no module yet", "a question cluster crosses the line for a frequent question");
const SupportCaseClosed = owed("support-case-closed", "trigger", "an event with no module yet", "a support case closes");
const WeeklyContactReviewDue = owed("weekly-contact-review-due", "trigger", "a schedule with no module yet", "the review window rolls over and the weekly contact review is due");

// APQC PCF 8.0, element 10401, name: "Measure customer satisfaction with customer problems, requests, and inquiries handling"
// APQC PCF 8.0, element 10401, definition: "Calculating satisfaction levels of customers by effectively evaluating the process of handling requests/inquiries of customers. Effectively calculate the performance of customer-requests/inquiries handling and resolution. Obtain information regarding requests/inquiries handling and resolution through customer feedback. Use it to explore new ideas and opportunities for enhanced customer requests/inquiries handling and resolution process."
// Ours, printed from the slots below, name: "Track each metric of satisfaction with the answers customers get"
// Ours, printed from the slots below, definition: "Track each metric of satisfaction with the answers customers get, so that how satisfaction with the answers customers get is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the survey response record and the support case record. It is worked out by the metric record. The latest reading is handling satisfaction, which activity 6.5.1.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a support case closes, the review window rolls over and the weekly contact review is due or a question cluster crosses the line for a frequent question. It reads the support case, survey response, support policy, help article, product and relationship records. It is held to the support policy and publication policy records and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey and survey response records. It records the answer cluster decision. It raises a request to answer cluster. It computes handling satisfaction and question cluster."
export const e6_5_1: Element = {
  id: "6.5.1", level: 3, parent: E6_5,
  pcf_id: 10401,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: SurveyResponse, words: "satisfaction with the answers customers get" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SurveyResponse }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: HandlingSatisfaction, type: "computed", place: "inside", by: HandlingSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
    { record: AnswerClusterRequestRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6 },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SupportCaseClosed },
    { kind: "schedule", ref: WeeklyContactReviewDue },
    { kind: "event", ref: QuestionClusterCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to explore new ideas and opportunities for enhanced customer requests / inquiries handling and resolution process", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E3_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 11687, name: "Solicit customer feedback on customer service experience"
// APQC PCF 8.0, element 11687, definition: "Creating an avenue for which the customer can provide feedback on their experience with how their inquiry, problem, or request was handled."
// Ours, printed from the slots below, name: "Ask for the feedback on the help a customer just got"
// Ours, printed from the slots below, definition: "Ask for the feedback on the help a customer just got, so that what people think of the help a customer just got changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by handling satisfaction, which activity 6.5.1.2 computes. What was done with it is stated by the answer cluster decision. It starts when a support case closes, the review window rolls over and the weekly contact review is due or a question cluster crosses the line for a frequent question. It reads the support case and relationship records. It is held to the support policy and publication policy records and the rule that a cluster gets one decision in a round. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_1_1: Element = {
  id: "6.5.1.1", level: 4, parent: E6_5_1,
  pcf_id: 11687,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "the help a customer just got" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11688, name: "Analyze customer service data and identify improvement opportunities"
// APQC PCF 8.0, element 11688, definition: "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."
// Ours, printed from the slots below, name: "Make the assessment of the help given to customers"
// Ours, printed from the slots below, definition: "Make the assessment of the help given to customers, so that whether the help given to customers is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record and the metric record. The evidence is stated by the support case record and the survey response record. What was found is stated by handling satisfaction, which activity 6.5.1.2 computes and question cluster, which activity 6.5.1.2 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by the answer cluster decision. Its other object is each idea for sparing customers a question they keep asking, so that a good idea for sparing customers a question they keep asking is not lost, and a weak one is dropped early. The thing itself is stated by the answer cluster decision. Who had it is stated by question cluster, which activity 6.5.1.2 computes. The need it would meet is stated by question cluster, which activity 6.5.1.2 computes. What it could be worth is stated by question cluster, which activity 6.5.1.2 computes. The cheapest way to find out is stated by nothing, because no record says how to try an answer out first. Whether it is taken up, kept or dropped is stated by the answer cluster decision. It starts when the survey response record is written. It reads the support case, survey response, support policy, help article and product records. It is held to the support policy record and the rule that a cluster gets one decision in a round. The customer service agent performs it. It records the answer cluster decision. It computes handling satisfaction and question cluster."
export const e6_5_1_2: Element = {
  id: "6.5.1.2", level: 4, parent: E6_5_1,
  pcf_id: 11688,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.46), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "the help given to customers" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    found: proposed([{ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, { computed: QuestionClusterComputation, from: E6_5_1_2 }], TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IdeaTemplate, { of: AnswerClusterDecision, words: "sparing customers a question they keep asking" }, {
      what: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
      from: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
      need: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
      worth: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
      test: proposed({ none: "no record says how to try an answer out first" }, TEMPLATE_DRAFT),
      fate: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: HandlingSatisfaction, type: "computed", place: "inside", by: HandlingSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_5_1 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6_5_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify areas in which improvements can be made", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18126, name: "Provide customer feedback to product management on customer service experience"
// APQC PCF 8.0, element 18126, definition: "Handing over data to management to analyze common issues in regards to customer service."
// Ours, printed from the slots below, name: "Pass on the feedback on questions customers keep asking"
// Ours, printed from the slots below, definition: "Pass on the feedback on questions customers keep asking, so that what people think of questions customers keep asking changes what the business does next. Who gave it is stated by the support case record. What it is about is stated by question cluster, which activity 6.5.1.2 computes. What they said is stated by the support case record. What it adds up to is stated by question cluster, which activity 6.5.1.2 computes and the answer cluster decision. What was done with it is stated by a request to answer cluster that activity 6.5.1.3 raises. It starts when the answer cluster decision is taken or the question cluster record is written. It reads the answer cluster, question cluster, support case and product records. It is held to the support policy and publication policy records and the rule that a cluster gets one decision in a round. The customer service agent performs it. It raises a request to answer cluster."
export const e6_5_1_3: Element = {
  id: "6.5.1.3", level: 4, parent: E6_5_1,
  pcf_id: 18126,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: QuestionCluster, words: "questions customers keep asking" }, {
    from: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    about: proposed({ computed: QuestionClusterComputation, from: E6_5_1_2 }, TEMPLATE_DRAFT),
    says: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    means: proposed([{ computed: QuestionClusterComputation, from: E6_5_1_2 }, { decision: AnswerClusterDecision }], TEMPLATE_DRAFT),
    answer: proposed({ request: AnswerClusterRequestRequest, raised_by: E6_5_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AnswerClusterRequestRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AnswerClusterDecision, place: "inside" },
    { record: QuestionCluster, place: "inside" },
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
