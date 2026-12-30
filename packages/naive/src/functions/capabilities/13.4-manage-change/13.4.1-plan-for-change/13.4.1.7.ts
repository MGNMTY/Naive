// 13.4.1.7 "Define future state". It does what ./writes.ts says of it.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { agree, changeIsKnown, goalsOf, holds, listIn, type Move, moves, onHold, projects, show, stands, touched, wordsIn } from "./the-change.ts";

export const prompts = {
  newSteps: {
    id: "newSteps",
    text: "Write how this work goes once the change is in. Start from the steps as they are today, what is wrong with them and what the change will produce. Give each step in order, with who does it, and leave out what caused the trouble. Then say in one or two sentences what is different from today. Name no tool the change does not produce and the work does not use already.",
  },
  whatWillBeTrue: {
    id: "whatWillBeTrue",
    text: "Say what is true once people work the new way, in two or three short sentences they could repeat to a colleague. Read what is wrong today, what the change is for and how the work goes now. Write it as it will be, in the present tense. Promise no figure the records do not hold.",
  },
  newSkills: {
    id: "newSkills",
    text: "Say what each role must be able to do in the new way of working that it does not do now. Read who does each step today and what the change will produce, because people have to be able to use it. Name roles, never people.",
  },
  rulesInTheWay: {
    id: "rulesInTheWay",
    text: "This process is governed by the rules named here. For each rule, say what it should say so that it does not stop the new way of working, or that it can stay as it is. When all you have of a rule is its name, say what you take it to mean and that it has to be checked against the rule itself.",
  },
  arrived: {
    id: "arrived",
    text: "Ask for an aim for this change: what will be true when it has arrived, by what day, and the figure that shows it. Use the day the project ends. When it has none, say that a day is still to be set. Then say which goal the change serves. When that goal is only proposed, say so and ask for it to be agreed first. When no goal is given, say that the change serves no goal yet.",
  },
} as const;

const SEATS = "seats-of-the-new-way", SKILLS = "what-the-new-way-asks-of-people", RULES = "rules-that-must-let-the-new-way-work", HABITS = "habits-the-new-way-asks-for", ARRIVED = "the-day-the-change-has-arrived";
/** The changes to draw now. A picture drawn for one on hold would be out of date when it starts again. */
const going = (f: Facts): readonly Move[] => moves(f).filter((m) => !onHold(m.project));
/** Each process a change replaces, with its steps, beside the project that changes it. A process two changes touch is taken once. */
const work = (f: Facts): readonly { readonly old: Rec; readonly project: Rec }[] =>
  going(f).flatMap((m) => touched(f, m.change).filter((r) => listIn(r, "steps").length > 0).map((old) => ({ old, project: m.project }))).filter((x, at, xs) => xs.findIndex((y) => y.old === x.old) === at);
const nextId = (old: Rec): string => `${old.id}-next`;
const oldOf = (f: Facts, draft: Rec): Rec | undefined => work(f).find((x) => nextId(x.old) === draft.id)?.old;

export const defineFutureState = activity({
  title: "Define future state",
  entry: both(
    holds([Project], "a change that is not on hold", (f) => projects(f).some((p) => !onHold(p))),
    changeIsKnown,
    holds([Process, OrganizationalChange, Project], "a process the change covers, with the steps it has today", (f) => work(f).length > 0),
  ),
  exit: leftBehind("the change says what will be true, the new way stands as a draft beside the old one, and a dated aim is asked for", [
    {
      record: Process, which: (r, f) => oldOf(f, r) !== undefined, fields: ["id", "name", "purpose", "trigger", "owner", "steps", "status", "replaces", "change_note"],
      wrong: (r, f) => (oldOf(f, r)?.value["outputs"] !== undefined && r.value["outputs"] === undefined ? "has no outputs, and the process it replaces has" : null),
    },
    { record: Request, which: requestsFor(OrgUnit, SEATS), fields: RAISED, unless: "no seat changes" },
    { record: Request, which: requestsFor(Skill, SKILLS), fields: RAISED, unless: "the change produces nothing new to use" },
    { record: Request, which: requestsFor(Policy, RULES), fields: RAISED, unless: "no rule governs the work" },
    { record: Request, which: requestsFor(Values, HABITS), fields: RAISED, unless: "it asks for no habit the values do not name" },
    { record: Request, which: requestsFor(Goal, ARRIVED), fields: RAISED },
    { record: OrganizationalChange, which: (r, f) => going(f).some((m) => m.change === r), fields: ["future_state"] },
  ], [Goal]),
  tasks: {
    // The id is the old process's with -next after it, as 13.4.3.2 looks for it, so no fixed beginning can be named.
    "13.4.1.7.N1": leaving(task.worker.generate({
      title: "Draft the new way of working", act: create(Process), reads: [Process, OrganizationalChange, Project], prompt: prompts.newSteps, fills: ["steps", "change_note"],
      each: (f) => work(f).map(({ old, project }) => {
        const id = nextId(old), { name, purpose, trigger, outputs } = old.value;
        return { about: id, inputs: { today: show([old], "name", "steps", "outputs"), change: show([project], "purpose", "problem", "deliverables") }, fixed: { id, name, purpose, trigger, ...(outputs === undefined ? {} : { outputs }), status: "draft", replaces: old.id } };
      }),
    }), ["owner"]),
    "13.4.1.7.N2": task.person({
      title: "Say who will own the new way", act: create(Process), reads: [Process, OrganizationalChange, Project],
      asks: { id: "nextOwner", text: "This is a first draft of how the work goes once the change is in. The old way stays in use. Who will own this work then?" }, only: (r) => r.id.endsWith("-next") && r.value["owner"] === undefined, fill: ["owner"], confirm: {},
    }),
    "13.4.1.7.N3": task.worker.generate({
      title: "Say what will be true", act: modify(OrganizationalChange, ["future_state"]), reads: [OrganizationalChange, Project, Process], prompt: prompts.whatWillBeTrue, fills: ["future_state"],
      each: (f) => going(f).map(({ change, project }) => ({ about: change.id, inputs: { change: show([project], "name", "problem", "purpose"), processes: show(touched(f, change), "name", "steps") }, fixed: { id: change.id } })),
    }),
    "13.4.1.7.N4": agree(modify(OrganizationalChange, ["future_state"]), "futureIsRight", "Agree to what will be true", "what will be true once people work the new way"),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the seats of the new way", from: "13.4.1.7", wants: OrgUnit, subject: SEATS, reads: [Process, OrganizationalChange, Project],
      question: { id: "seatsThen", text: "Once the change is in, is a seat added or dropped, or does one answer for something else or to someone else? Say which. Say no when the seats stay as they are." },
      due: (f) => work(f).map(({ old }) => ({ of: old.id, basis: basisOf(Process, [old]) })),
    }).map((t, n) => [`13.4.1.7.N${5 + n}`, t])),
    "13.4.1.7.N7": request({
      title: "Ask for what people must be able to do", from: "13.4.1.7", wants: Skill, subject: SKILLS, reads: [Process, OrganizationalChange, Project], prompt: prompts.newSkills,
      due: (f) => work(f).filter((x) => listIn(x.project, "deliverables").length > 0).map(({ old, project }) => ({ of: old.id, inputs: { today: show([old], "name", "steps"), produces: listIn(project, "deliverables") }, basis: [...basisOf(Process, [old]), ...basisOf(Project, [project])] })),
    }),
    "13.4.1.7.N8": request({
      title: "Ask for the rules that must let the new way work", from: "13.4.1.7", wants: Policy, subject: RULES, reads: [Process, OrganizationalChange, Project], prompt: prompts.rulesInTheWay,
      due: (f) => work(f).filter((x) => listIn(x.old, "governed_by").length > 0).map(({ old, project }) => ({ of: old.id, inputs: { process: show([old], "name", "governed_by", "steps"), change: project.value["purpose"] }, basis: basisOf(Process, [old]) })),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for a habit no value names", from: "13.4.1.7", wants: Values, subject: HABITS, reads: [Project, OrganizationalChange],
      question: { id: "newHabit", text: "What will people have to do differently every day that none of our values names yet, and which value does it belong under? Say no when there is nothing." },
      due: (f) => going(f).map(({ project }) => ({ of: project.id, basis: basisOf(Project, [project]) })),
    }).map((t, n) => [`13.4.1.7.N${9 + n}`, t])),
    "13.4.1.7.N11": request({
      title: "Ask for a dated aim", from: "13.4.1.7", wants: Goal, subject: ARRIVED, reads: [Project, OrganizationalChange], mayRead: [Goal], prompt: prompts.arrived,
      due: (f) => going(f).map(({ project }) => {
        const goals = goalsOf(all(f, Goal), project).filter(stands);
        return { of: project.id, inputs: { change: show([project], "name", "purpose", "ends"), goals: goals.map((g) => ({ statement: g.value["statement"], status: wordsIn(g, "status") || "proposed" })) }, basis: [...basisOf(Goal, goals), ...basisOf(Project, [project])] };
      }),
    }),
  },
});
