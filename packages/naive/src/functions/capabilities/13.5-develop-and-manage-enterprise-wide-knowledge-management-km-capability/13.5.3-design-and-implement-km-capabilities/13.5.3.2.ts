// 13.5.3.2 "Design resource model for KM approaches", as ./writes.ts says it: what the steps of the new way need, a seat, a
// skill, training, money or a standard, is asked of the function that provides it.

import { activity, both, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { entries, found, newWay, newWayChosen, NEW_WAY, show, some, wayOf } from "../kept-knowledge.ts";

export const prompts = {
  seats: {
    id: "seats",
    text: "For each role the steps of this procedure name, say who takes it: an agent, somebody already here, or a person still to be found. Use the seats of the team plan and the people on record. When a seat is empty, name it and say that the founder covers it until it is filled. When there is no team plan, say so and take the founder to hold every role.",
  },
  skills: {
    id: "skills",
    text: "Some of these steps are done by a role for which nobody's skills are on record. For each of those steps, say the skill it cannot be done without, which role needs it, and how good its holder must be: able to do it with help, alone, or well enough to show others. Name no skill the steps do not ask for.",
  },
  standards: {
    id: "standards",
    text: "Some steps of this procedure do not say what must be true before the work goes on. Ask for the standards the people in these roles work to: what a written answer must hold, who may check it, and how soon. Give each as one short rule somebody could be held to, and name the step it is for. Say of none that it is agreed already.",
  },
} as const;

const staffed = found(Process, "the process for keeping knowledge, in use, with somebody to do each step", (f) => { const way = wayOf(f), steps = entries(way, "steps"); return way?.value["status"] === "active" && steps.length && steps.every((s) => s["by"]) ? way : undefined; });
const steps = (f: Facts) => show(some(wayOf(f)), "name", "owner", "steps");
type Person = { readonly id: string; readonly role?: string; readonly skills?: readonly string[] };
const people = (f: Facts): readonly Person[] => all(f, People).flatMap((r) => entries(r, "people") as unknown as readonly Person[]);
/** The steps done by a role for which nobody on record has a skill named. */
const unproven = (f: Facts) => entries(wayOf(f), "steps").filter((s) => !people(f).some((p) => (p.role === s["by"] || p.id === s["by"]) && (p.skills?.length ?? 0) > 0));
const onWay = (f: Facts, ...beside: readonly string[]): readonly string[] => [...basisOf(Process, some(wayOf(f))), ...beside];
const chosen = (f: Facts): readonly Rec[] => some(newWay(f));

const STEPS = "steps-of-keeping-knowledge";

export const a13_5_3_2 = activity({
  title: "Design resource model for KM approaches",
  entry: both(newWayChosen, staffed),
  exit: leftBehind("every step of the new way has been asked a seat for, and what is missing for it is asked of whoever provides it", [
    { record: Request, which: requestsFor(TeamPlan, STEPS), fields: RAISED },
    { record: Request, which: requestsFor(Skill, STEPS), fields: RAISED, unless: "every step is done by a role whose skills are on record" },
    { record: Request, which: requestsFor(TrainingPlan, STEPS), fields: RAISED, unless: "nobody has to learn a step first" },
    { record: Request, which: requestsFor(Budget, NEW_WAY.id), fields: RAISED, unless: "the new way costs no money" },
    { record: Request, which: requestsFor(Policy, STEPS), fields: RAISED, unless: "every step says what must be true before work goes on" },
  ], [TeamPlan, People]),
  tasks: {
    "13.5.3.2.N1": request({
      title: "Ask for a seat for each step", from: "13.5.3.2", wants: TeamPlan, subject: STEPS, reads: [DecisionRecord, Process], mayRead: [TeamPlan, People], prompt: prompts.seats,
      due: (f) => [{
        inputs: { new_way: show(chosen(f), "answer"), procedure: steps(f), seats: all(f, TeamPlan).flatMap((r) => entries(r, "roles")), people: people(f) },
        basis: onWay(f, ...basisOf(TeamPlan, all(f, TeamPlan)), ...basisOf(People, all(f, People))),
      }],
    }),
    "13.5.3.2.N2": request({
      title: "Ask for the skills the steps need", from: "13.5.3.2", wants: Skill, subject: STEPS, reads: [Process], mayRead: [People], prompt: prompts.skills,
      due: (f) => (unproven(f).length ? [{ inputs: { steps_with_no_skill_on_record: unproven(f), people: people(f) }, basis: onWay(f, ...basisOf(People, all(f, People))) }] : []),
    }),
    ...Object.fromEntries([
      ...requestInTheirWords({
        title: "Prepare the ask for training in the steps", from: "13.5.3.2", wants: TrainingPlan, subject: STEPS, reads: [Process], mayRead: [People],
        question: { id: "learn", text: "Who is to do one of these steps and cannot do it yet, how could they learn it on real work, and what may that cost? When nobody's skills are on record, say who has to be asked first. Say no when everyone can do their step." },
        due: (f) => [{ basis: onWay(f, ...basisOf(People, all(f, People))) }],
      }),
      ...requestInTheirWords({
        title: "Prepare the ask for money for the new way", from: "13.5.3.2", wants: Budget, subject: NEW_WAY.id, reads: [DecisionRecord, Process],
        question: { id: "money", text: "Does the new way of keeping knowledge need money for people, for training or for tools? How much for each, and from which month? Say no when it costs only hours of people already here." },
        due: (f) => [{ basis: onWay(f, ...basisOf(DecisionRecord, chosen(f))) }],
      }),
    ].map((t, n) => [`13.5.3.2.N${3 + n}`, t])),
    "13.5.3.2.N7": request({
      title: "Ask for the standards the steps are held to", from: "13.5.3.2", wants: Policy, subject: STEPS, reads: [Process], prompt: prompts.standards,
      due: (f) => (entries(wayOf(f), "steps").some((s) => !s["passes_when"]) ? [{ inputs: { procedure: steps(f) }, basis: onWay(f) }] : []),
    }),
  },
});
