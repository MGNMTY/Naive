// What each Human Capital activity that writes no record today should write (the document register, document-contents.json,
// says which ones those are). This is a specification and not the elements: no element or program reads it yet.
//
// Three rules decide what an activity writes:
//   - A record of Human Capital's own, or one that belongs to no function, is written by the activity itself.
//   - A record that another function owns is asked for with a `request` (B8, EE-345): the activity says which record type
//     it wants, what it is about and which records it rests on, and the owner writes the record.
//   - A figure or a report that code works out is not written at all, because it would be stored twice.
//
// Every field says who gives it. Code works out what a rule can settle, and says the rule here as a function of what the
// activity read. A worker writes only wording, from the inputs shown to it. No field here is a person's to give: what a
// person decides, such as the answer to a question, stays off the record until they give it.
//
// Every input says beside itself what the activity does without it. A change to any of them opens the activity again: what
// is still open is drawn up again, and a record a person has answered or approved stands as it is (EE-543). Where new
// wording for such a record waits is not said here, because nobody has decided it.
//
// The tests: silent-activities-test.ts holds this file to itself, and silent-activities-acceptance-test.ts holds the
// programs to it. Each activity here fails the second one until it is written.
import { requestIdFor } from "../../engine/program/request-id.ts";
import type { ElementId } from "../../core/element-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { E7_1_1_5, E7_1_1_6, E7_1_1_8, E7_1_2_2, E7_1_2_4, E7_1_2_5, E7_1_2_7, E7_1_2_8, E7_1_2_9, E7_1_2_11, E7_1_2_12, E7_1_3_3, E7_2_2_4, E7_2_2_5, E7_3_1_3, E7_3_2_4, E7_3_4_1, E7_3_4_7, E7_4_1, E7_4_3, E7_4_5, E7_5_4, E7_7_4, E7_7_5, E7_7_7_1, E7_7_8_3 } from "./handles.ts";
import { Artifact } from "../../records/types/artifact.record.ts";
import { Audit } from "../../records/types/audit.record.ts";
import { Budget } from "../../records/types/budget.record.ts";
import { Connection } from "../../records/types/connection.record.ts";
import { Constraints } from "../../records/types/constraints.record.ts";
import { Contract } from "../../records/types/contract.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Meeting } from "../../records/types/meeting.record.ts";
import { Metric } from "../../records/types/metric.record.ts";
import { Obligation } from "../../records/types/obligation.record.ts";
import { OrgUnit } from "../../records/types/org-unit.record.ts";
import { PayRun } from "../../records/types/pay-run.record.ts";
import { People } from "../../records/types/people.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../records/types/research-synthesis.record.ts";
import { Skill } from "../../records/types/skill.record.ts";
import { StakeholderUpdate } from "../../records/types/stakeholder-update.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { TeamPlan } from "../../records/types/team-plan.record.ts";
import { Timesheet } from "../../records/types/timesheet.record.ts";
import { TrainingPlan } from "../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../records/types/training-record.record.ts";

/** One input of an activity, what is good enough in it, and which part of it the worker's words come from. */
export type Input = {
  readonly reads: RecordHandle;
  /**
   * What the activity does when the record is missing, is not good enough or was taken back. `waits`: it writes nothing and
   * its run names the record it waits for. `goes on`: it writes, and its run is graded lower and names the record.
   */
  readonly without: "waits" | "goes on";
  /** What the record has to hold before the activity may use it, or null when a valid record is always good enough. */
  readonly enough: string | null;
  /** The field the activity works from, as a path in the record: a worker is shown it, and a change to it is a change to what is written. */
  readonly tells: string;
};

type Value = Readonly<Record<string, unknown>>;
/** What code works a field out from: the good records of each input, and the time of this run and of the first one. */
export type Given = {
  readonly inputs: readonly { readonly type: string; readonly place: string; readonly id: string | null; readonly value: Value }[];
  readonly now: string;
  readonly first: string;
};
/** Who gives a field. Code's carries the rule itself, and a worker's names the inputs its words come from. */
export type Field =
  | { readonly by: "code"; readonly is: (_g: Given) => unknown }
  | { readonly by: "worker"; readonly from: "every input" | readonly [RecordHandle, ...RecordHandle[]] };

/** The one record the activity writes, with every field it fills. For a record another function owns that is a request, and `wants` is the type asked for. */
export type Writes = { readonly record: RecordHandle; readonly wants?: RecordHandle; /** What a request has to cover, for the person who reads this. */ readonly about?: string; readonly fields: (_activity: string) => Readonly<Record<string, Field>> };

export type Silent = {
  readonly activity: ElementId;
  readonly writes: Writes;
  readonly from: readonly [Input, ...Input[]];
  /** Record types that main does not have yet and that will add to what it writes or reads. It runs without them. */
  readonly later?: readonly string[];
};

const needs = (reads: RecordHandle, enough: string | null, tells: string): Input => ({ reads, without: "waits", enough, tells });
const helps = (reads: RecordHandle, enough: string | null, tells: string): Input => ({ reads, without: "goes on", enough, tells });

const code = (is: (_g: Given) => unknown): Field => ({ by: "code", is });
const fixed = (value: unknown): Field => code(() => value);
const worker = (...from: readonly RecordHandle[]): Field => { const [one, ...more] = from; return { by: "worker", from: one ? [one, ...more] : "every input" }; };
/** The first good record of a type, which the activity's own `needs` says is there. */
const theOne = (g: Given, type: RecordHandle) => g.inputs.find((i) => i.type === type.id);
const pathOf = (i: Given["inputs"][number]): string => i.id === null ? i.place : `${i.place}/${i.id}`;
const aYearAfter = (now: string): string => `${Number(now.slice(0, 4)) + 1}${now.slice(4, 10)}`;

/** The last day of the latest period whose hours were approved. */
const payPeriod = (g: Given): string => String(g.inputs.filter((i) => i.type === Timesheet.id).map((i) => i.value["period_end"]).toSorted().at(-1));

const called = (wants: RecordHandle, subject: string | ((_g: Given) => string), type: RecordHandle): { readonly id: Field } => ({ id: code((g) => requestIdFor(wants, { type, id: typeof subject === "string" ? subject : subject(g) })) });
/**
 * Asks the function that owns a record type for one. The request is named after the record wanted and which one it is,
 * by the id that record is to have, or by the record `of` it is about where Finance asks for one of the type about another of its own (EE-609), never after who asks: an activity elsewhere that wants the same record joins this request. What
 * it asks is a worker's wording; `about` here says to a person what that has to cover.
 */
const asks = (wants: RecordHandle, subject: string | ((_g: Given) => string), about: string, of: RecordHandle = wants): Writes => ({ record: Request, wants, about, fields: (activity) => ({
  ...called(wants, subject, of), wants: fixed(wants.id), about: worker(), from: fixed(activity), status: fixed("requested"),
  basis: code((g) => g.inputs.map(pathOf).toSorted()), raised: code((g) => g.first.slice(0, 10)),
}) });
/** An open question for the founder, who decides it. Naive drafts the options and never the answer. */
const question = (id: string, says: string): Writes => ({ record: DecisionRecord, fields: () => ({ id: fixed(id), question: fixed(says), options: worker(), status: fixed("open") }) });

const thePlan = needs(TeamPlan, null, "roles[].why");
const aGoal = needs(Goal, "a goal in force", "statement");
const whoWorksHere = needs(People, null, "people[].role");
const theMoney = helps(Budget, "at least one line", "lines[].amount");

/** What each activity should write, in APQC's order. */
export const SILENT: readonly Silent[] = [
  { activity: E7_1_1_5, writes: asks(Budget, "planned-roles", "what each planned role costs, and from which month"), from: [thePlan, helps(Budget, "at least one line, so the same cost is not asked for twice", "lines[].amount")] },
  { activity: E7_1_1_6, writes: asks(Metric, "work-on-people", "a measure of the work on people, and the goal it serves"), from: [aGoal, thePlan] },
  { activity: E7_1_1_8, writes: asks(Connection, "team-plan-tool-for-people", "a tool the work on people needs, and what it has to hold", TeamPlan), from: [thePlan, helps(Constraints, "at least one thing the business must not do", "must_not[].statement")] },
  { activity: E7_1_2_2, writes: question("people-pay-and-rewards", "How should the business pay and reward the people who work here?"), from: [aGoal, thePlan, theMoney], later: ["compensation-plan"] },
  { activity: E7_1_2_4, writes: question("people-recognition", "Which programs should reward strong work and good leadership?"), from: [aGoal, whoWorksHere, theMoney], later: ["people-program"] },
  { activity: E7_1_2_5, writes: question("people-fair-chance", "What should the business do so that everybody has a fair chance here?"), from: [whoWorksHere, helps(Policy, "a policy that is approved", "title")], later: ["inclusion-plan"] },
  { activity: E7_1_2_7, writes: question("people-recruiting", "How should the business find and hire the people it needs?"), from: [thePlan, theMoney], later: ["employer-promise", "compensation-plan"] },
  { activity: E7_1_2_8, writes: question("people-training", "Which training should the business give the people who work here?"), from: [thePlan, whoWorksHere, theMoney], later: ["training-program"] },
  { activity: E7_1_2_9, writes: question("people-programs", "Which other programs for the people here are worth what they cost?"), from: [aGoal, whoWorksHere, theMoney], later: ["people-program", "compensation-plan"] },
  { activity: E7_1_2_11, writes: asks(Audit, "policy-in-practice", "whether daily practice follows one policy, and what does not"), from: [needs(Policy, "a policy that is approved", "title"), whoWorksHere] },
  { activity: E7_1_2_12, writes: question("people-benefits", "Which benefits should the business offer, and what may they cost?"), from: [whoWorksHere, theMoney], later: ["compensation-plan"] },
  { activity: E7_1_3_3, writes: asks(StakeholderUpdate, "plan-for-people", "how the plan for people is going, and who should hear it"), from: [thePlan] },
  { activity: E7_2_2_4, writes: asks(Supplier, "finds-candidates", "a firm that finds candidates, for which role and on what terms"), from: [needs(TeamPlan, "a role nobody fills yet", "roles[].why"), theMoney], later: ["job-requisition"] },
  { activity: E7_2_2_5, writes: asks(Policy, "team-plan-referrals", "the rule for putting somebody forward, and what is given for it", TeamPlan), from: [whoWorksHere, theMoney], later: ["relationship"] },
  { activity: E7_3_1_3, writes: { record: Meeting, fields: () => ({
    id: code((g) => `check-in-${theOne(g, TrainingRecord)?.id}`), title: fixed("How the start went"), goal: fixed("Hear from somebody new what helped in their first weeks and what was missing"),
    outcome_expected: fixed(["What to keep and what to change for the next person who starts"]), called_by: fixed("human-capital-agent"),
    attendees: code((g) => [{ id: theOne(g, TrainingRecord)?.value["person"], kind: "person" }]), status: fixed("planned"), agenda: worker(),
  }) }, from: [whoWorksHere, needs(TrainingRecord, "a training somebody finished", "title"), helps(TrainingPlan, "a plan in force", "name")] },
  { activity: E7_3_2_4, writes: question("people-reviews", "What should change in the way work is reviewed here?"), from: [whoWorksHere, needs(Meeting, "a talk that was held", "closed_at"), helps(OrgUnit, "a unit in force", "name")], later: ["performance-review"] },
  { activity: E7_3_4_1, writes: { record: TrainingPlan, fields: () => ({ id: fixed("development-needs"), name: fixed("What the people here need to learn"), status: fixed("draft"), needs: worker() }) }, from: [aGoal, needs(Skill, "a skill in use, with the roles that need it", "name"), helps(People, null, "people[].role")] },
  { activity: E7_3_4_7, writes: question("people-learning-review", "Which training should go on, change or stop?"), from: [needs(TrainingPlan, "a plan in force", "name"), needs(TrainingRecord, "a training somebody finished", "title")], later: ["training-program"] },
  { activity: E7_4_1, writes: asks(Contract, "speaking-for-employees", "recognizing who speaks for the employees, and on which matters"), from: [whoWorksHere, needs(Obligation, "a duty that applies", "title")], later: ["relationship"] },
  { activity: E7_4_3, writes: { record: OrgUnit, fields: () => ({
    id: code((g) => `committee-${theOne(g, Contract)?.id}`), name: code((g) => `Committee of the business and ${theOne(g, Contract)?.value["counterparty"]}`), classification: fixed("committee"), status: fixed("proposed"),
    posts: worker(Contract), remit: worker(), meets: worker(Contract), review_due: code((g) => aYearAfter(g.first)),
  }) }, from: [needs(Contract, "an agreement that was signed and is not void", "title"), helps(Meeting, "a talk that was held", "closed_at")], later: ["relationship"] },
  { activity: E7_4_5, writes: asks(Obligation, "employer", "a duty the law puts on an employer here, and who imposes it"), from: [whoWorksHere, helps(Obligation, "a duty that applies, so the same one is not asked for twice", "title")] },
  { activity: E7_5_4, writes: asks(PayRun, payPeriod, "paying the people for one period, by its first and last day"), from: [needs(Timesheet, "hours that were approved", "period_start"), whoWorksHere, helps(Obligation, "a duty that applies", "title")], later: ["employment-contract"] },
  { activity: E7_7_4, writes: asks(Connection, "team-plan-staff-system", "a staff system that fails or is missing, and what has to work again", TeamPlan), from: [needs(Connection, "a system that is not revoked", "title")] },
  { activity: E7_7_5, writes: asks(Metric, "figure-on-people", "a figure about the people here, and the question it answers"), from: [aGoal, helps(Metric, "a measure in use, so the same one is not asked for twice", "name")] },
  { activity: E7_7_7_1, writes: asks(ResearchSynthesis, "question-on-people", "the question about the people here that no report answers, and who asks it"), from: [aGoal] },
  { activity: E7_7_8_3, writes: { record: Artifact, fields: () => ({
    id: code((g) => `summary-${theOne(g, ResearchSynthesis)?.id}`), kind: fixed("document"), title: code((g) => theOne(g, ResearchSynthesis)?.value["question"]), audience: fixed(["team"]),
    built_at: code((g) => g.now), built_from: code((g) => g.inputs.map((i) => ({ record: pathOf(i) }))),
  }) }, from: [needs(ResearchSynthesis, "a study that a person approved", "question")] },
];

/** The activities that are right to write nothing, each with the reason. */
export const WORKED_OUT: Readonly<Record<string, string>> = {
  "7.1.3.1": "It works out how far the goals for people are reached. Naive keeps the reading of a measure itself, once 7.1.1.6 has asked for the measure.",
  "7.1.3.2": "It works out what the work on people adds to the goals, the same way as 7.1.3.1.",
  "7.2.1.1": "which roles nobody fills, and whether the money is there, is read from the team plan, the people and the budget each time",
  "7.2.2.6": "It works out which place brings good candidates, from the records of the candidates.",
  "7.5.1.7": "It works out how many people stay and how they feel about the work.",
  "7.5.2.4": "It compares the provider's enrollments with what the pay run took and paid, so code works it out on every read.",
  "7.7.1": "It compiles a report from records that exist, and a report is drawn when somebody opens it.",
  "7.7.7.2": "It works out the questions of the study that 7.7.7.1 asked for, and the study's record holds them.",
  "7.7.7.3": "It works out how to do the study that 7.7.7.1 asked for, and the study's record holds the method.",
  "7.7.7.4": "It looks up where each fact is kept, and the knowledge-sources record says so already.",
  "7.7.7.5": "It reads the people, the activity summary and the timesheets, which hold the figures already.",
  "7.7.8.1": "It checks figures before they are used. A wrong figure is put right in the record it came from.",
  "7.7.8.2": "It works out what the figures mean, and the record of the study that 7.7.7.1 asked for holds the findings.",
};

/** The activities whose record types are built and whose specification is not written yet, with the types each one writes. */
export const NEXT: Readonly<Record<string, readonly [string, ...string[]]>> = {
  "7.1.1.7": ["employee-communication"],
  "7.1.1.9": ["employer-promise"],
  "7.1.2.6": ["inclusion-plan"],
  "7.2.1.2": ["job-requisition"],
  "7.2.1.3": ["job-requisition"],
  "7.2.1.4": ["job-requisition"],
  "7.2.1.5": ["job-requisition"],
  "7.2.1.6": ["job-requisition"],
  "7.2.1.7": ["job-requisition"],
  "7.2.2.1": ["job-requisition"],
  "7.2.2.2": ["recruiting-event"],
  "7.2.2.3": ["relationship", "consent"],
  "7.2.3.1": ["job-requisition", "assessment-tool"],
  "7.2.3.2": ["candidate-assessment"],
  "7.2.3.3": ["candidate-assessment", "assessment-tool"],
  "7.2.3.4": ["relationship", "candidate-assessment"],
  "7.2.4.1": ["employment-contract"],
  "7.2.4.2": ["employment-contract"],
  "7.2.5.1": ["background-check"],
  "7.2.5.2": ["relationship"],
  "7.2.5.3": ["job-requisition", "relationship"],
  "7.3.2.1": ["performance-review"],
  "7.3.2.2": ["performance-review"],
  "7.3.2.3": ["performance-review"],
  "7.4.2": ["bargaining-round", "employment-contract"],
  "7.5.1.1": ["compensation-plan"],
  "7.5.1.2": ["compensation-plan"],
  "7.5.1.3": ["compensation-plan"],
  "7.5.1.4": ["compensation-plan"],
  "7.5.1.5": ["employment-contract", "compensation-plan"],
  "7.5.1.8": ["compensation-plan"],
  "7.5.1.9": ["compensation-plan"],
  "7.5.2.1": ["compensation-plan"],
  "7.5.2.2": ["benefit-enrollment"],
  "7.5.2.3": ["benefit-claim"],
  "7.5.3.1": ["people-program"],
  "7.5.3.2": ["compensation-plan"],
  "7.5.5": ["employee-suggestion"],
  "7.6.2.4": ["departure"],
  "7.7.9": ["employee-suggestion"],
  "7.8.1": ["employee-communication"],
};

/** The activities that cannot be specified yet, with the record types each one waits for. */
export const WAITING: Readonly<Record<string, readonly [string, ...string[]]>> = {
  "7.2.5.4": ["data-erasure", "relationship"],
  "7.4.4": ["employee-case"],
  "7.5.1.6": ["reward-given"],
  "7.7.2": ["employee-case"],
  "7.8.2": ["survey", "employee-survey-response"],
  "7.8.3": ["internal-message", "message-receipt"],
};
