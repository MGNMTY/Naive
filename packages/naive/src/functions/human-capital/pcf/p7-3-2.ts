// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_3, E7_3_2, E7_7_1, E7_7_7, E7_7_8 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, GoalTemplate, InformationTemplate, PerformanceTemplate, ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { ActivitySummary } from "../../../records/types/activity-summary.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PromotionOrDemotionDecision = owed("promotion-or-demotion", "decision", "a decision kind with no module yet", "promotion or demotion");
const MeetingObligation = owed("meeting-obligation", "record-type", "the function views name it; its schema is not built");
const PerformanceReview = owed("performance-review", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OneOnOneDue = owed("one-on-one-due", "trigger", "a schedule with no module yet", "a one-on-one meeting falls due");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const PeriodStarted = owed("period-started", "trigger", "a schedule with no module yet", "a period starts");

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

// APQC PCF 8.0, element 10479, name: "Define employee performance objectives"
// APQC PCF 8.0, element 10479, definition: "Outlining the objectives for employee performance. Establish key performance objectives and measures such as customer-focus objectives, financially focused objectives, and employee growth objectives."
// Ours, printed from the slots below, name: "Set each goal for a person's own work"
// Ours, printed from the slots below, definition: "Set each goal for a person's own work, so that everyone working on a person's own work can tell what is meant to become true, and whether it has. What is true once it is met is stated by the performance review record. The figure that shows it is stated by the performance review record. The date it is meant for is stated by the performance review record. Who answers for it is stated by the people record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the delegation record. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the people and goal records. It is held to the delegation record. The human capital agent performs it. It writes the performance review record."
export const e7_3_2_1: Element = {
  id: "7.3.2.1", level: 4, parent: E7_3_2,
  pcf_id: 10479,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: PerformanceReview, words: "a person's own work" }, {
    true_when: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    measure: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    due: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    owner: proposed({ record: People }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PerformanceReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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
  outputs: proposed([{ record: PerformanceReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 21435, name: "Document employee performance"
// APQC PCF 8.0, element 21435, definition: "Document the results of both formal reviews to include both positive and negative feedback and commentary. May include acknowledgement by involved parties."
// Ours, printed from the slots below, name: "Write down the information about what was said in a person's review"
// Ours, printed from the slots below, definition: "Write down the information about what was said in a person's review, so that anyone who may see it can rely on what is on record about what was said in a person's review. What it says is stated by the performance review record. Where it comes from is stated by the meeting record. What it is used for is stated by the training plan record and the promotion or demotion decision. That it is right is shown by the performance review record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long a review is kept. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the performance review and meeting records. It is held to the delegation record. The human capital agent performs it. It writes the performance review record."
export const e7_3_2_3: Element = {
  id: "7.3.2.3", level: 4, parent: E7_3_2,
  pcf_id: 21435,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PerformanceReview, words: "what was said in a person's review" }, {
    holds: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    source: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: TrainingPlan }, { decision: PromotionOrDemotionDecision }], TEMPLATE_DRAFT),
    correct: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a review is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PerformanceReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PerformanceReview, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10481, name: "Monitor and update performance program"
// APQC PCF 8.0, element 10481, definition: "Assessing and revamping performance programs, including the instruments used to measure employee performance standards. Review and upgrade these performance programs to avoid any deprivations and ensure effectiveness."
// Ours, printed from the slots below, name: "Keep up the program for regular talks and reviews of people's work"
// Ours, printed from the slots below, definition: "Keep up the program for regular talks and reviews of people's work, so that the separate work on regular talks and reviews of people's work adds up to one lasting benefit. The benefit it serves is stated by the performance review record. The work it holds together is stated by the meeting obligation record. Who takes part is stated by the people record and the org unit record. The rules it runs by are stated by the meeting obligation record. The money it may use is stated by nothing, because no record sets the hours these talks may take. Whether the benefit comes is seen from the meeting record. It is changed or ended only by the delegation record. It starts when a period starts, a period ends or a one-on-one meeting falls due. It reads the people, org unit and meeting records. It is held to the delegation record. The human capital agent performs it. It writes the meeting obligation record."
export const e7_3_2_4: Element = {
  id: "7.3.2.4", level: 4, parent: E7_3_2,
  pcf_id: 10481,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: MeetingObligation, words: "regular talks and reviews of people's work" }, {
    benefit: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    work: proposed({ record: MeetingObligation }, TEMPLATE_DRAFT),
    members: proposed([{ record: People }, { record: OrgUnit }], TEMPLATE_DRAFT),
    rules: proposed({ record: MeetingObligation }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets the hours these talks may take" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MeetingObligation, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: OrgUnit, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E7_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
