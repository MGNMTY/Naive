import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_3, E7_7_1, E7_7_7, E7_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { HumanCapitalAgent, MeetingObligation, PeriodEnded, PeriodStarted } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ActivitySummary } from "../../../../records/types/activity-summary.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { PerformanceReview } from "../../../../records/types/performance-review.record.ts";

const OneOnOneDue = owed("one-on-one-due", "trigger", "a schedule with no module yet", "a one-on-one meeting falls due");

// APQC PCF 8.0, element 10470, name: "Manage employee performance"
// APQC PCF 8.0, element 10470, definition: "Defining individual performance objectives. Review performance in order to provide appraisals. Evaluate the efficiency and effectiveness of the current performance program. Update it regularly."
// Ours, printed from the slots below, name: "Manage the performance of each person's work"
// Ours, printed from the slots below, definition: "Manage the performance of each person's work, so that where each person's work falls short is seen while there is still time to act. What was expected is stated by the performance review record and the goal record. What happened is stated by the performance review record and the meeting record. How far apart the two are is the performance review record. Why they differ is stated by the performance review record. What is done about it is stated by the performance review record and the training plan record. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the people, goal, activity summary, meeting and org unit records. It is held to the delegation record. The human capital agent performs it. It writes the performance review and meeting obligation records."
export const e7_3_2: Element = {
  id: "7.3.2", level: 3, parent: E7_3,
  pcf_id: 10470,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: PerformanceReview, words: "each person's work" }, {
    expected: proposed([{ record: PerformanceReview }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ record: PerformanceReview }, { record: Meeting }], TEMPLATE_DRAFT),
    gap: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    causes: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    answer: proposed([{ record: PerformanceReview }, { record: TrainingPlan }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PerformanceReview, type: "stored", place: "inside" },
    { record: MeetingObligation, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: Meeting, place: "inside" },
    { record: OrgUnit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Delegation, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodStarted },
    { kind: "schedule", ref: PeriodEnded },
    { kind: "schedule", ref: OneOnOneDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_7_1,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
