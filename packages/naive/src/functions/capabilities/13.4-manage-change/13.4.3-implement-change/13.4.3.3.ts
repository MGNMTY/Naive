// 13.4.3.3: a person decides which jobs a change moves or ends, and what the law and fairness ask for comes first (./writes.ts).

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { changing, entries, losesNone, PROJECTS, show, underWay, type Entry } from "./change.ts";

export const prompts = {
  waysToDoTheWork: {
    id: "waysToDoTheWork",
    text: "A change alters the work people do here. Read what it will produce, what was wrong before, the jobs people hold today and the roles that are planned. In options, list the ways the new work could be done by the people there are: at least two, each in one plain sentence that says what happens to each job it touches. One of them always keeps everyone, in a changed job. Offer an open role only when it is given to you. When no roles are planned, use only the jobs held today. Speak of jobs and never of a person by name. Do not say which way is best, because a person chooses.",
  },
  legalDuties: {
    id: "legalDuties",
    text: "Jobs here may change or end because of this change. Ask which duties the law and the contracts set to consult people, to give notice and to pay them, and the last day for each, counted back from the day the change starts. Say which jobs are touched. Say that it has to be answered before anyone is told. When the change has no day it starts, say that the dates wait for it. Do not say what the law is, because you are asking.",
  },
  fairChoice: {
    id: "fairChoice",
    text: "Ask for the rules for choosing who takes a new or changed job when more than one person could. Say what the rules must settle: who is offered it first, what counts and what does not. They are written before any name is considered and are the same for everyone. Use the jobs and the planned roles you are given. Name no person.",
  },
  learning: {
    id: "learning",
    text: "Some roles that are planned here are open, and somebody who works here may move into one. Ask for what a person who moves must learn: compare what the open role is for with the skills people have today. Say by which day, which is the day the change starts when it has one, and who they can ask in the first weeks. Speak of jobs and never of a person by name. Where the records do not say what a role needs, ask for that to be found out first.",
  },
} as const;

const STAFF = placeOf(People), PLAN = placeOf(TeamPlan), DECIDED = "jobs-that-change", CHOOSING = "choosing-who-takes-a-new-job";
const people = (f: Facts): readonly Entry[] => all(f, People).flatMap((r) => entries(r.value["people"]));
const roles = (f: Facts): readonly Entry[] => all(f, TeamPlan).flatMap((r) => entries(r.value["roles"]));
const open = (f: Facts): readonly Entry[] => roles(f).filter((r) => r["occupant"] === "person" && r["status"] === "open");
const same = (a: unknown, b: unknown): boolean => String(a).toLowerCase() === String(b).toLowerCase();
/** Whether somebody holds a role the team plan does not keep, so that the change may touch their job. */
const someRoleGoes = (f: Facts): boolean => people(f).some((p) => !roles(f).some((r) => same(r["id"], p["role"]) || same(r["name"], p["role"])));

const decision = (p: Rec, f: Facts): Rec | undefined => all(f, DecisionRecord).find((r) => r.id === `${DECIDED}-${p.id}`);
const undecided = (f: Facts): readonly Rec[] => underWay(f).filter((p) => decision(p, f) === undefined);
const decidedHere = (id: unknown, f: Facts): boolean => underWay(f).some((p) => p.id === id && decision(p, f) !== undefined);

const staffed: Guard = { says: `${STAFF} lists who works here, and says that more than one person does the work`, reads: [STAFF], holds: (f) => people(f).length > 0 && all(f, People).every((r) => r.value["mode"] !== "solo") };
const forPeople: Guard = { says: `${PLAN}, when there is one, has a role that a person could do`, reads: [PLAN], holds: (f) => !all(f, TeamPlan).length || roles(f).some((r) => r["occupant"] === "person") };
const toDecide: Guard = { says: `${PROJECTS} holds a change under way whose effect on jobs nobody has decided`, reads: [PROJECTS, placeOf(DecisionRecord)], holds: (f) => undecided(f).length > 0 };
/** The jobs people hold and what they can do, with no names. */
const jobs = (f: Facts) => people(f).map((p) => ({ role: p["role"], ...(p["skills"] === undefined ? {} : { skills: p["skills"] }) }));

export const transition = activity({
  title: "Support transition to new roles or exit strategies for incumbents",
  entry: both(staffed, changing, forPeople, toDecide),
  // The dates and the roles on the change are due only when a person gives them, so nothing here asks for them.
  exit: leftBehind("it is decided which jobs move or end and why, and the legal duties, a fair way to choose and the training are asked for", [
    { record: DecisionRecord, which: (r) => r.id.startsWith(DECIDED), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Project, which: (r) => r.value["status"] === "active", fields: ["id"], wrong: (r, f) => (decision(r, f) ? null : "nobody has decided which jobs it moves or ends") },
    { record: Request, which: requestsFor(Obligation, DECIDED), fields: RAISED, unless: "everyone holds a role the team plan keeps" },
    { record: Request, which: requestsFor(Policy, CHOOSING), fields: RAISED, unless: "one person works here" },
    { record: Request, which: requestsFor(TrainingPlan, DECIDED), fields: RAISED, unless: "no role for a person is open" },
  ], [TeamPlan]),
  tasks: {
    "13.4.3.3.N1": leaving(task.worker.generate({
      title: "List the ways to do the new work", act: create(DecisionRecord, "id", { ids: [DECIDED] }), reads: [Project, People], mayRead: [TeamPlan], prompt: prompts.waysToDoTheWork, fills: ["options"],
      each: (f) => undecided(f).map((p) => ({
        about: `${DECIDED}-${p.id}`, inputs: { change: show([p], "name", "purpose", "problem", "deliverables", "starts"), jobs: jobs(f), roles: roles(f) },
        fixed: { id: `${DECIDED}-${p.id}`, question: "Which jobs move or end because of this change, and why?", status: "open" },
      })),
    }), ["answer", "reasons", "decided_by"]),
    "13.4.3.3.N2": task.person({
      title: "Decide which jobs move or end", act: create(DecisionRecord, "id", { ids: [DECIDED] }), reads: [Project, People], mayRead: [TeamPlan],
      only: stillToSay([DECIDED], ["answer", "reasons", "decided_by"]), asks: { id: "jobsThatChange", text: "Which way do you choose, and have you spoken to a lawyer if any job ends? Why is it needed, what else did you consider before ending a job, and who decides this?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.4.3.3.N3": task.person({
      title: "Give the dates people's jobs hang on", act: modify(Project, ["milestones"]), reads: [Project], mayRead: [DecisionRecord],
      asks: { id: "jobDates", text: "Does a job move or end? If so, on which day is everyone told, when do talks end, and when does each new job start or old one stop? Add these dates to the ones the change has. Say no when every job stays as it is." },
      only: (r, f) => decidedHere(r.id, f), fill: ["milestones"], confirm: () => ({}), refuses: (r) => losesNone(r, "milestones", ["id"]),
    }),
    "13.4.3.3.N4": task.person({
      title: "Name the roles the change alters or ends", act: modify(OrganizationalChange, ["roles"]), reads: [Project], mayRead: [OrganizationalChange, DecisionRecord],
      asks: { id: "rolesThatMove", text: "Which roles does this change alter or end, and what does each become? Name the role and never the person who holds it. Say no when every role stays as it is." },
      only: (r, f) => r.value["status"] !== "cancelled" && decidedHere(r.value["project"], f), fill: ["roles"], confirm: () => ({}), refuses: (r) => losesNone(r, "roles", ["role"]),
    }),
    "13.4.3.3.N5": request({
      title: "Ask for the duties to consult and give notice", from: "13.4.3.3", wants: Obligation, subject: DECIDED, reads: [People, Project], mayRead: [TeamPlan], prompt: prompts.legalDuties,
      due: (f) => (someRoleGoes(f) ? underWay(f).map((p) => ({ of: p.id, inputs: { today: f.today, change: show([p], "name", "starts"), jobs: jobs(f).map((j) => j.role) }, basis: [...basisOf(People, all(f, People)), ...basisOf(Project, [p])] })) : []),
    }),
    "13.4.3.3.N6": request({
      title: "Ask for a fair way to choose", from: "13.4.3.3", wants: Policy, subject: CHOOSING, reads: [People], mayRead: [TeamPlan], prompt: prompts.fairChoice,
      due: (f) => (people(f).length > 1 ? [{ inputs: { jobs: jobs(f).map((j) => j.role), roles: roles(f) }, basis: [...basisOf(People, all(f, People)), ...basisOf(TeamPlan, all(f, TeamPlan))] }] : []),
    }),
    "13.4.3.3.N7": request({
      title: "Ask for the training", from: "13.4.3.3", wants: TrainingPlan, subject: DECIDED, reads: [People, Project], mayRead: [TeamPlan], prompt: prompts.learning,
      due: (f) => (open(f).length ? underWay(f).map((p) => ({ of: p.id, inputs: { change: show([p], "name", "starts", "deliverables"), jobs: jobs(f), roles: roles(f) }, basis: [...basisOf(People, all(f, People)), ...basisOf(TeamPlan, all(f, TeamPlan)), ...basisOf(Project, [p])] })) : []),
    }),
  },
});
