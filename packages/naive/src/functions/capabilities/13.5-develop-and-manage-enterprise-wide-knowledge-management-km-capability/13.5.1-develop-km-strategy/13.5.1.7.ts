// 13.5.1.7 "Develop training and communication plans": what it does is agreed in ./writes.ts.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { caught, chosen, governed, LEARNER, people, show, stepsOf, wayChosen, type Person, type Step } from "./parts.ts";

export const prompts = {
  whatToLearn: {
    id: "whatToLearn",
    text: "Say what these people must know and be able to do for the new way of keeping knowledge: what they must know of the way that was chosen before the first day, and what they must be able to do on their own after it. Work from the steps that fall to them. When no step names them, they only have to find an answer and use it. Leave out what their skills show they can do already. Write two or three short sentences, and say nothing of how they feel about it.",
  },
} as const;

const PROCESSES = placeOf(Process), PEOPLE = placeOf(People), TRAINING = "keeping-knowledge";
/** One entry to make: a person, or everyone who shares a role. */
type Learner = { readonly id: string; readonly name: string; readonly who: readonly Person[] };
const isNamed = (p: Person, by: unknown): boolean => [p.id, p.name, p.role].some((x) => x === by);
/** The process people have to learn, once somebody has approved its steps. */
const inForce = (f: Facts): readonly Rec[] => caught(f).filter((r) => r.value["status"] === "active");
/** Everyone on record but the owner of the process. Several who share a role are one entry. */
const learners = (f: Facts): readonly Learner[] => {
  const others = people(f).filter((p) => !isNamed(p, inForce(f)[0]?.value["owner"]));
  return [...new Set(others.map((p) => p.role))].map((role) => {
    const who = others.filter((p) => p.role === role), one = who.length === 1 ? who[0] : undefined;
    return { id: `${LEARNER}${one?.id ?? role}`, name: one?.name ?? role, who };
  });
};
const theirSteps = (f: Facts, l: Learner): readonly Step[] => stepsOf(inForce(f)[0]).filter((s) => l.who.some((p) => isNamed(p, s.by)));

const stepsApproved: Guard = { says: `${PROCESSES} holds the process for keeping answers, and it is active`, reads: [PROCESSES], holds: (f) => stepsOf(inForce(f)[0]).length > 0 };
const somebodyLearns: Guard = {
  says: `${PEOPLE} says whether one person carries the business or several share it, and names somebody beside the owner of the process`, reads: [PEOPLE, PROCESSES],
  holds: (f) => learners(f).length > 0 && all(f, People).some((r) => typeof r.value["mode"] === "string"),
};

const [trainingAsked, trainingTold] = requestInTheirWords({
  title: "Prepare the ask for training", from: "13.5.1.7", wants: TrainingPlan, subject: TRAINING, reads: [DecisionRecord, Process, People],
  question: { id: "training", text: "Who cannot do their part yet, what must they learn and on which real task, by what day, with how many hours and how much money, who answers for it, and what will show that it worked? Say no when everyone can do their part." },
  due: (f) => [{ basis: [...basisOf(Process, inForce(f)), ...basisOf(People, all(f, People)), ...basisOf(DecisionRecord, governed(f))] }],
});

export const training = activity({
  title: "Develop training and communication plans",
  entry: both(wayChosen, stepsApproved, somebodyLearns),
  exit: leftBehind("everyone who has to learn the new way has an entry that says where they stand and what they must be able to do", [
    { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(LEARNER), fields: ["id", "name", "role", "interest", "attitude", "needs", "headcount"] },
    { record: Request, which: requestsFor(TrainingPlan, TRAINING), fields: RAISED, unless: "everyone can do their part" },
  ]),
  tasks: {
    "13.5.1.7.N1": leaving(task.worker.generate({
      title: "Say what each person has to learn", act: create(ProjectStakeholderRegister, "id", { ids: [LEARNER] }), reads: [DecisionRecord, Process, People], prompt: prompts.whatToLearn, fills: ["needs"],
      each: (f) => learners(f).map((l) => {
        const mine = theirSteps(f, l);
        return {
          about: l.id, inputs: { way_chosen: chosen(f), people: l.who.map(({ id, role, skills }) => ({ id, role, skills })), steps_that_fall_to_them: mine, all_steps: show(inForce(f), "steps") },
          fixed: { id: l.id, name: l.name, role: mine.map((s) => s.do).join("; ") || "Looks answers up", headcount: l.who.length },
        };
      }),
    }), ["interest", "attitude"]),
    "13.5.1.7.N2": task.person({
      title: "Say where each person stands", act: create(ProjectStakeholderRegister, "id", { ids: [LEARNER] }), reads: [DecisionRecord, Process, People], only: (r) => r.id.startsWith(LEARNER),
      asks: { id: "stands", text: "What does this person gain from the new way, and what does it cost them in their day? What have they done lately that shows where they stand: do they lead it, back it, not mind, doubt it or block it?" },
      fill: ["interest", "attitude"], confirm: {},
    }),
    "13.5.1.7.N3": trainingAsked,
    "13.5.1.7.N4": { ...trainingTold, shows: (_r, f) => `Who does what: ${learners(f).map((l) => `${l.name}: ${theirSteps(f, l).map((s) => s.do).join("; ") || "looks answers up"}`).join(". ")}.` },
  },
});
