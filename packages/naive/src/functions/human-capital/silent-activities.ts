// What each Human Capital activity that writes no record today should write (the document register, document-contents.json,
// says which ones those are). This is a specification and not the elements: no element or program reads it yet, and
// silent-activities-test.ts holds the programs to it, so each activity here fails there until it is written.
//
// Three rules decide what an activity writes:
//   - A record of Human Capital's own, or one that belongs to no function, is written by the activity itself.
//   - A record that another function owns is asked for with a `request` (B8, EE-345): the activity says which record type
//     it wants, what it is about and which records it rests on, and the owner writes the record.
//   - A figure or a report that code works out is not written at all, because it would be stored twice.
//
// Every input says beside itself what the activity does without it. A change to any of them opens the activity again. What
// such a second run does to a record somebody already approved is not said here, because nobody has decided it.
import type { ElementId } from "../../core/element-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { E7_1_1_5, E7_1_1_6, E7_1_1_8, E7_1_2_2, E7_1_2_4, E7_1_2_5, E7_1_2_7, E7_1_2_8, E7_1_2_9, E7_1_2_11, E7_1_2_12, E7_1_3_3, E7_2_1_1, E7_2_2_4, E7_2_2_5, E7_3_1_3, E7_3_2_4, E7_3_4_1, E7_3_4_7, E7_4_1, E7_4_3, E7_4_5, E7_5_4, E7_7_4, E7_7_5, E7_7_7_1, E7_7_8_3 } from "./handles.ts";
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
import { ResearchSynthesis } from "../../records/types/research-synthesis.record.ts";
import { Skill } from "../../records/types/skill.record.ts";
import { StakeholderUpdate } from "../../records/types/stakeholder-update.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { TeamPlan } from "../../records/types/team-plan.record.ts";
import { Timesheet } from "../../records/types/timesheet.record.ts";
import { TrainingPlan } from "../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../records/types/training-record.record.ts";

/** One input of an activity, and what is good enough in it. */
export type Input = {
  readonly reads: RecordHandle;
  /**
   * What the activity does when the record is missing, is not good enough or was taken back. `waits`: it writes nothing and
   * its run names the record it waits for. `goes on`: it writes, and its run is graded lower and names the record.
   */
  readonly without: "waits" | "goes on";
  /** What the record has to hold before the activity may use it, or null when a valid record is always good enough. */
  readonly enough: string | null;
};

export type Writes =
  /** A record the activity writes itself. */
  | { readonly by: "itself"; readonly record: RecordHandle; readonly act: "create" | "modify"; readonly fields: readonly [string, ...string[]] }
  /** A record another function owns, which the activity asks for. */
  | { readonly by: "request"; readonly wants: RecordHandle; readonly about: string };

export type Silent = {
  readonly activity: ElementId;
  readonly writes: Writes;
  readonly from: readonly [Input, ...Input[]];
  /** Record types that main does not have yet and that will add to what it writes or reads. It runs without them. */
  readonly later?: readonly string[];
};

const needs = (reads: RecordHandle, enough: string | null): Input => ({ reads, without: "waits", enough });
const helps = (reads: RecordHandle, enough: string | null): Input => ({ reads, without: "goes on", enough });
const asks = (wants: RecordHandle, about: string): Writes => ({ by: "request", wants, about });
/** An open question for the founder, who decides it. Naive drafts the options and never the answer. */
const question: Writes = { by: "itself", record: DecisionRecord, act: "create", fields: ["id", "question", "options", "status"] };

const thePlan = needs(TeamPlan, null);
const aGoal = needs(Goal, "a goal in force");
const whoWorksHere = needs(People, null);
const theMoney = helps(Budget, "at least one line");

/** What each activity should write, in APQC's order. */
export const SILENT: readonly Silent[] = [
  { activity: E7_1_1_5, writes: asks(Budget, "what each planned role costs, and from which month"), from: [thePlan, helps(Budget, "at least one line, so the same cost is not asked for twice")] },
  { activity: E7_1_1_6, writes: asks(Metric, "a measure of the work on people, and the goal it serves"), from: [aGoal, thePlan] },
  { activity: E7_1_1_8, writes: asks(Connection, "a tool the work on people needs, and what it has to hold"), from: [thePlan, helps(Constraints, "at least one thing the business must not do")] },
  { activity: E7_1_2_2, writes: question, from: [aGoal, thePlan, theMoney], later: ["compensation-plan"] },
  { activity: E7_1_2_4, writes: question, from: [aGoal, whoWorksHere, theMoney], later: ["people-program"] },
  { activity: E7_1_2_5, writes: question, from: [whoWorksHere, helps(Policy, "a policy that is approved")], later: ["inclusion-plan"] },
  { activity: E7_1_2_7, writes: question, from: [thePlan, theMoney], later: ["employer-promise", "compensation-plan"] },
  { activity: E7_1_2_8, writes: question, from: [thePlan, whoWorksHere, theMoney], later: ["training-program"] },
  { activity: E7_1_2_9, writes: question, from: [aGoal, whoWorksHere, theMoney], later: ["people-program", "compensation-plan"] },
  { activity: E7_1_2_11, writes: asks(Audit, "whether daily practice follows one policy, and what does not"), from: [needs(Policy, "a policy that is approved"), whoWorksHere] },
  { activity: E7_1_2_12, writes: question, from: [whoWorksHere, theMoney], later: ["compensation-plan"] },
  { activity: E7_1_3_3, writes: asks(StakeholderUpdate, "how the plan for people is going, and who should hear it"), from: [thePlan] },
  { activity: E7_2_1_1, writes: { by: "itself", record: TeamPlan, act: "modify", fields: ["roles"] }, from: [needs(TeamPlan, "a role nobody fills yet"), helps(Skill, "a skill in use, with the roles that need it")], later: ["job-requisition"] },
  { activity: E7_2_2_4, writes: asks(Supplier, "a firm that finds candidates, for which role and on what terms"), from: [needs(TeamPlan, "a role nobody fills yet"), theMoney], later: ["job-requisition"] },
  { activity: E7_2_2_5, writes: asks(Policy, "the rule for putting somebody forward, and what is given for it"), from: [whoWorksHere, theMoney], later: ["relationship"] },
  { activity: E7_3_1_3, writes: { by: "itself", record: Meeting, act: "create", fields: ["id", "title", "goal", "outcome_expected", "called_by", "attendees", "status", "agenda"] }, from: [whoWorksHere, needs(TrainingRecord, "a training somebody finished"), helps(TrainingPlan, "a plan in force")] },
  { activity: E7_3_2_4, writes: question, from: [whoWorksHere, needs(Meeting, "a talk that was held"), helps(OrgUnit, "a unit in force")], later: ["performance-review"] },
  { activity: E7_3_4_1, writes: { by: "itself", record: TrainingPlan, act: "create", fields: ["id", "name", "needs"] }, from: [aGoal, needs(Skill, "a skill in use, with the roles that need it"), helps(People, null)] },
  { activity: E7_3_4_7, writes: question, from: [needs(TrainingPlan, "a plan in force"), needs(TrainingRecord, "a training somebody finished")], later: ["training-program"] },
  { activity: E7_4_1, writes: asks(Contract, "recognizing who speaks for the employees, and on which matters"), from: [whoWorksHere, needs(Obligation, "a duty that applies")], later: ["relationship"] },
  { activity: E7_4_3, writes: { by: "itself", record: OrgUnit, act: "create", fields: ["id", "name", "classification", "posts", "remit", "meets", "review_due"] }, from: [needs(Contract, "an agreement that was signed and is not void"), helps(Meeting, "a talk that was held")], later: ["relationship"] },
  { activity: E7_4_5, writes: asks(Obligation, "a duty the law puts on an employer here, and who imposes it"), from: [whoWorksHere, helps(Obligation, "a duty that applies, so the same one is not asked for twice")] },
  { activity: E7_5_4, writes: asks(PayRun, "paying the people for one period, by its first and last day"), from: [needs(Timesheet, "hours that were approved"), whoWorksHere, helps(Obligation, "a duty that applies")], later: ["employment-contract"] },
  { activity: E7_7_4, writes: asks(Connection, "a staff system that fails or is missing, and what has to work again"), from: [needs(Connection, "a system that is not revoked")] },
  { activity: E7_7_5, writes: asks(Metric, "a figure about the people here, and the question it answers"), from: [aGoal, helps(Metric, "a measure in use, so the same one is not asked for twice")] },
  { activity: E7_7_7_1, writes: asks(ResearchSynthesis, "the question about the people here that no report answers, and who asks it"), from: [aGoal] },
  { activity: E7_7_8_3, writes: { by: "itself", record: Artifact, act: "create", fields: ["id", "kind", "title", "audience", "built_at", "built_from"] }, from: [needs(ResearchSynthesis, "a study that a person approved")] },
];

/** The activities that are right to write nothing, each with the reason. */
export const WORKED_OUT: Readonly<Record<string, string>> = {
  "7.1.3.1": "It works out how far the goals for people are reached. Naive keeps the reading of a measure itself, once 7.1.1.6 has asked for the measure.",
  "7.1.3.2": "It works out what the work on people adds to the goals, the same way as 7.1.3.1.",
  "7.2.2.6": "It works out which place brings good candidates, from the records of the candidates.",
  "7.5.1.7": "It works out how many people stay and how they feel about the work.",
  "7.7.1": "It compiles a report from records that exist, and a report is drawn when somebody opens it.",
  "7.7.7.2": "It works out the questions of the study that 7.7.7.1 asked for, and the study's record holds them.",
  "7.7.7.3": "It works out how to do the study that 7.7.7.1 asked for, and the study's record holds the method.",
  "7.7.7.4": "It looks up where each fact is kept, and the knowledge-sources record says so already.",
  "7.7.7.5": "It reads the people, the activity summary and the timesheets, which hold the figures already.",
  "7.7.8.1": "It checks figures before they are used. A wrong figure is put right in the record it came from.",
  "7.7.8.2": "It works out what the figures mean, and the record of the study that 7.7.7.1 asked for holds the findings.",
};

/** The activities that cannot be specified yet, with the record types each one waits for. */
export const WAITING: Readonly<Record<string, readonly [string, ...string[]]>> = {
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
  "7.2.5.3": ["relationship"],
  "7.2.5.4": ["data-erasure", "relationship"],
  "7.3.2.1": ["performance-review"],
  "7.3.2.2": ["performance-review"],
  "7.3.2.3": ["performance-review"],
  "7.4.2": ["bargaining-round", "employment-contract"],
  "7.4.4": ["employee-case"],
  "7.5.1.1": ["compensation-plan"],
  "7.5.1.2": ["compensation-plan"],
  "7.5.1.3": ["compensation-plan"],
  "7.5.1.4": ["compensation-plan"],
  "7.5.1.5": ["employment-contract", "compensation-plan"],
  "7.5.1.6": ["reward-given"],
  "7.5.1.8": ["compensation-plan"],
  "7.5.1.9": ["compensation-plan"],
  "7.5.2.1": ["compensation-plan"],
  "7.5.2.2": ["benefit-enrollment"],
  "7.5.2.3": ["benefit-claim"],
  "7.5.2.4": ["benefit-reconciliation", "benefit-enrollment"],
  "7.5.3.1": ["compensation-plan"],
  "7.5.3.2": ["compensation-plan"],
  "7.5.5": ["employee-suggestion"],
  "7.6.2.4": ["outplacement-help"],
  "7.7.2": ["employee-case"],
  "7.7.9": ["employee-suggestion"],
  "7.8.1": ["employee-communication"],
  "7.8.2": ["employee-survey"],
  "7.8.3": ["internal-message", "message-receipt"],
};
