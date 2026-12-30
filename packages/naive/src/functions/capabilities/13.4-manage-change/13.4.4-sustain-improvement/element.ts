import { E13_4, E13_4_4_1 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { CapabilitiesAgent, ChangePlan, SustainedPerformance, SustainedPerformanceComputation } from "../../../shared/owed.ts";
import { E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ChangeAdoptionReached = owed("change-adoption-reached", "trigger", "an event with no module yet", "adoption of a change is reached");
const ChangeReviewDue = owed("change-review-due", "trigger", "a schedule with no module yet", "a review date in the change plan arrives");

// APQC PCF 8.0, element 11137, name: "Sustain improvement"
// APQC PCF 8.0, element 11137, definition: "Sustaining the impact of the change process in order to enact continual process improvement. Monitor the performance of re-engineered business processes. Identify best practices and potential issues. Effectuate remedial steps."
// Ours, printed from the slots below, name: "Keep up the continuity of a change that has taken hold"
// Ours, printed from the slots below, definition: "Keep up the continuity of a change that has taken hold, so that a change that has taken hold keeps going, or comes back in time, when something breaks. What must not stop is stated by the change plan record. What could stop it is stated by the postmortem record and the change plan record. How long it may stop is stated by nothing, because no record says how long an improvement may slip before it counts as lost. How it is brought back is stated by the change plan record. It is set in motion only by the decision rights record. That it works is shown by sustained performance, which activity 13.4.4.1 computes. It starts when adoption of a change is reached or a review date in the change plan arrives. It reads the organizational change, change plan, metric reading and postmortem records. The capabilities agent performs it. It writes the change plan, knowledge article, process improvement, metric, metric reading, request, postmortem and process records. It computes sustained performance."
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
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Postmortem, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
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
