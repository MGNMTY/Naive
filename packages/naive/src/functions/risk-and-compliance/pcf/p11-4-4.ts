// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E11_4, E11_4_4 } from "./handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ContinuityTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContinuityCoverageComputation = owed("continuity-coverage", "computation", "a computation with no module yet");
const RecoveryLimitsDecision = owed("recovery-limits", "decision", "a decision kind with no module yet", "recovery limits");
const ContinuityCoverage = owed("continuity-coverage", "record-type", "a derived record type with no module yet");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ContinuityPlanReviewDue = owed("continuity-plan-review-due", "trigger", "a schedule with no module yet", "a continuity plan's review date arrives");
const DependencyChanged = owed("dependency-changed", "trigger", "an event with no module yet", "a dependency changes");
const ExerciseRecorded = owed("exercise-recorded", "trigger", "an event with no module yet", "an exercise of a continuity plan is recorded");

// APQC PCF 8.0, element 11224, name: "Maintain continuous business operations"
// APQC PCF 8.0, element 11224, definition: "Evaluating business operations. Determine which activities generate revenues, perform best, and provide good returns."
// Ours, printed from the slots below, name: "Keep up the continuity of vital work through every change in people and tools"
// Ours, printed from the slots below, definition: "Keep up the continuity of vital work through every change in people and tools, so that vital work through every change in people and tools keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by the continuity plan record, the connection record and the people record. How long it may stop is stated by the recovery limits decision and the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record says who may declare that a disruption has begun. That it works is shown by the exercise record and continuity coverage, which process 11.4.4 computes. It starts when a continuity plan's review date arrives, an exercise of a continuity plan is recorded or a dependency changes. It reads the continuity plan, exercise, connection and people records. The risk and compliance agent performs it. It writes the continuity plan record. It computes continuity coverage."
export const e11_4_4: Element = {
  id: "11.4.4", level: 3, parent: E11_4,
  pcf_id: 11224,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.61), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "vital work through every change in people and tools" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed([{ record: ContinuityPlan }, { record: Connection }, { record: People }], TEMPLATE_DRAFT),
    time: proposed([{ decision: RecoveryLimitsDecision }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record says who may declare that a disruption has begun" }, TEMPLATE_DRAFT),
    tested: proposed([{ record: Exercise }, { computed: ContinuityCoverageComputation, from: E11_4_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContinuityPlan, type: "stored", place: "inside" },
    { record: ContinuityCoverage, type: "computed", place: "inside", by: ContinuityCoverageComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Exercise, place: "inside" },
    { record: Connection, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ContinuityPlanReviewDue },
    { kind: "event", ref: ExerciseRecorded },
    { kind: "event", ref: DependencyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
