// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_4, E13_4_4, E13_4_4_1, E13_4_4_2 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ContinuityTemplate, IssueTemplate, KnowledgeTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SustainedPerformanceComputation = owed("sustained-performance", "computation", "a computation with no module yet");
const ChangePlan = owed("change-plan", "record-type", "the function views name it; its schema is not built");
const SustainedPerformance = owed("sustained-performance", "record-type", "a derived record type with no module yet");
const LessonLearnedRequest = owed("lesson-learned", "request", "a request kind with no module yet", "lesson learned");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ChangeAdoptionReached = owed("change-adoption-reached", "trigger", "an event with no module yet", "adoption of a change is reached");
const ChangedProcessFellBack = owed("changed-process-fell-back", "trigger", "an event with no module yet", "performance falls back after a change");
const ChangeReviewDue = owed("change-review-due", "trigger", "a schedule with no module yet", "a review date in the change plan arrives");

// APQC PCF 8.0, element 11137, name: "Sustain improvement"
// APQC PCF 8.0, element 11137, definition: "Sustaining the impact of the change process in order to enact continual process improvement. Monitor the performance of re-engineered business processes. Identify best practices and potential issues. Effectuate remedial steps."
// Ours, printed from the slots below, name: "Keep up the continuity of a change that has taken hold"
// Ours, printed from the slots below, definition: "Keep up the continuity of a change that has taken hold, so that a change that has taken hold keeps going, or comes back in time, when something breaks. What must not stop is stated by the change plan record. What could stop it is stated by the postmortem record and the change plan record. How long it may stop is stated by nothing, because no record says how long an improvement may slip before it counts as lost. How it is brought back is stated by the change plan record. It is set in motion only by the decision rights record. That it works is shown by sustained performance, which activity 13.4.4.1 computes. It starts when adoption of a change is reached or a review date in the change plan arrives. It reads the change plan, metric reading and postmortem records. The capabilities agent performs it. It writes the change plan record. It raises a lesson learned request. It computes sustained performance."
export const e13_4_4: Element = {
  id: "13.4.4", level: 3, parent: E13_4,
  pcf_id: 11137,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ChangePlan, words: "a change that has taken hold" }, {
    vital: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    threats: proposed([{ record: Postmortem }, { record: ChangePlan }], TEMPLATE_DRAFT),
    time: proposed({ none: "no record says how long an improvement may slip before it counts as lost" }, TEMPLATE_DRAFT),
    way: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    tested: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: SustainedPerformance, type: "computed", place: "inside", by: SustainedPerformanceComputation },
    { record: LessonLearnedRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ChangeAdoptionReached },
    { kind: "schedule", ref: ChangeReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enact continual process improvement", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E1_3_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11164, name: "Monitor improved process performance"
// APQC PCF 8.0, element 11164, definition: "Monitoring the performance of improved business processes. Track the key performance indicators of the upgraded processes in order to gauge its contribution to the desired change. Expedite through the use of business process management software."
// Ours, printed from the slots below, name: "Watch the performance of a process after it has been improved"
// Ours, printed from the slots below, definition: "Watch the performance of a process after it has been improved, so that where a process after it has been improved falls short is seen while there is still time to act. What was expected is stated by the metric record and the change plan record. What happened is stated by the metric reading record. How far apart the two are is sustained performance, which activity 13.4.4.1 computes. Why they differ is stated by the postmortem record. What is done about it is stated by the change plan record and the postmortem record. It starts when adoption of a change is reached or a review date in the change plan arrives. It reads the change plan and metric reading records. The capabilities agent performs it. It computes sustained performance."
export const e13_4_4_1: Element = {
  id: "13.4.4.1", level: 4, parent: E13_4_4,
  pcf_id: 11164,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SustainedPerformance, words: "a process after it has been improved" }, {
    expected: proposed([{ record: Metric }, { record: ChangePlan }], TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ChangePlan }, { record: Postmortem }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainedPerformance, type: "computed", place: "inside", by: SustainedPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("gauge its contribution to the desired change", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11165, name: "Capture and reuse lessons learned from change process"
// APQC PCF 8.0, element 11165, definition: "Documenting and standardizing insights gleaned and the knowledge acquired from studying the change process already implemented. Create case studies/best practices guides from the process of implementing change. Include experienced personnel."
// Ours, printed from the slots below, name: "Pass on the knowledge about how a change was made and what it taught"
// Ours, printed from the slots below, definition: "Pass on the knowledge about how a change was made and what it taught, so that what was learned about how a change was made and what it taught is used by those who were not there. What was learned is stated by a lesson learned request that activity 13.4.4.2 raises and the postmortem record. That it is so is shown by sustained performance, which activity 13.4.4.1 computes. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when the sustained performance record is written. It reads the change plan, sustained performance and postmortem records. The capabilities agent performs it. It raises a lesson learned request."
export const e13_4_4_2: Element = {
  id: "13.4.4.2", level: 4, parent: E13_4_4,
  pcf_id: 11165,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: LessonLearnedRequest, words: "how a change was made and what it taught" }, {
    learned: proposed([{ request: LessonLearnedRequest, raised_by: E13_4_4_2 }, { record: Postmortem }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LessonLearnedRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: SustainedPerformance, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11166, name: "Take corrective action as necessary"
// APQC PCF 8.0, element 11166, definition: "Implement corrective action to adjust the re-engineered processes for maximizing the desired impact. Adjust business processes and systems to implement the desired change."
// Ours, printed from the slots below, name: "Put right each issue with an improvement that is slipping back"
// Ours, printed from the slots below, definition: "Put right each issue with an improvement that is slipping back, so that what has gone wrong with an improvement that is slipping back is put right, and does not come back. What went wrong is stated by sustained performance, which activity 13.4.4.1 computes. Whom it harms, and how badly, is stated by the postmortem record. Why it happened is stated by the postmortem record. What puts it right is stated by the change plan record. Who answers for it is stated by the postmortem record and the change plan record. That it is over is shown by sustained performance, which activity 13.4.4.1 computes. It starts when performance falls back after a change. It reads the change plan, sustained performance and postmortem records. The capabilities agent performs it. It writes the change plan record."
export const e13_4_4_3: Element = {
  id: "13.4.4.3", level: 4, parent: E13_4_4,
  pcf_id: 11166,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("put right", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ChangePlan, words: "an improvement that is slipping back" }, {
    what: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    cause: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    fix: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Postmortem }, { record: ChangePlan }], TEMPLATE_DRAFT),
    closed_when: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: SustainedPerformance, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: ChangedProcessFellBack }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to adjust the re - engineered processes for maximizing the desired impact", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
