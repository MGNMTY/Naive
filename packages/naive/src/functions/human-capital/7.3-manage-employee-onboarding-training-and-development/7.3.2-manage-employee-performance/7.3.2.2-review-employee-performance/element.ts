import { E7_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { ActivitySummary } from "../../../../../records/types/activity-summary.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 21434, name: "Review employee performance"
// APQC PCF 8.0, element 21434, definition: "Execution of employee reviews/performance on a frequent basis. May include ongoing feedback and coaching activities."
// Ours, printed from the slots below, name: "Make the assessment of a person's work over a period"
// Ours, printed from the slots below, definition: "Make the assessment of a person's work over a period, so that whether a person's work over a period is good enough is known from evidence, and something is done about it. What is looked at is stated by the performance review record. It is held against the performance review record and the goal record. The evidence is stated by the performance review record and the meeting record. What was found is stated by the performance review record. Who judges is stated by the delegation record. What is done about it is stated by the training plan record. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the performance review, people, activity summary and meeting records. It is held to the delegation record. The human capital agent performs it. It writes the performance review record."
export const e7_3_2_2: Element = {
  id: "7.3.2.2", level: 4, parent: E7_3_2,
  pcf_id: 21434,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: PerformanceReview, words: "a person's work over a period" }, {
    of: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    against: proposed([{ record: PerformanceReview }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: PerformanceReview }, { record: Meeting }], TEMPLATE_DRAFT),
    found: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: PerformanceReview, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PerformanceReview, place: "inside" },
    { record: People, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E7_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
