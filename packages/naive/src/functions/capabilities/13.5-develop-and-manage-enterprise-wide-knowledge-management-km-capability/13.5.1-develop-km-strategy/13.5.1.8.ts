// 13.5.1.8 "Develop change management approaches": what it does is agreed in ./writes.ts.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { chosen, DECIDED, decision, having, LEARNER, listOf, notHaving, PROJECT, show, wayChosen } from "./parts.ts";

export const prompts = {
  waysToMove: {
    id: "waysToMove",
    text: "Read the way of looking after knowledge that was chosen, and who the change reaches with where each of them stands. List two or three ways of bringing these people over to it, each in one plain sentence, such as all on the same day or one person first. Fit them to how far people support it: somebody who backs it can go first, and somebody who doubts it should not have to. Do not say which is best, because a person chooses.",
  },
  afterTheMove: {
    id: "afterTheMove",
    text: "Say what is true once people keep knowledge the new way, in two or three short sentences they could repeat to one another. Work from the way that was chosen and from what the project is for. Say nothing about how things are today or how the move is made.",
  },
} as const;

type Milestone = { readonly id: string; readonly name: string };
const PROJECTS = placeOf(Project), ENTRIES = placeOf(ProjectStakeholderRegister);
const MOVE = "how-we-move-to-the-new-way", CHANGE = "new-way-of-keeping-knowledge", TRAINING = "moving-to-the-new-way-of-keeping-knowledge";
/** The project 13.5.1.6 began, while it has not been called off or finished. */
const isTheProject = (r: Rec): boolean => r.id.startsWith(PROJECT) && !["cancelled", "completed"].includes(String(r.value["status"]));
const project = (f: Facts): readonly Rec[] => notHaving(f, Project).filter(isTheProject).slice(0, 1);
/** The entries 13.5.1.7 made for the people the change reaches. */
const isReached = (r: Rec): boolean => r.id.startsWith(LEARNER) && r.value["status"] !== "retired";
const reached = (f: Facts): readonly Rec[] => notHaving(f, ProjectStakeholderRegister).filter(isReached);
/** Whether another record says already how work changes under the project, so that no second one is made. */
const describedAlready = (f: Facts): boolean => notHaving(f, OrganizationalChange, "cancelled").some((r) => r.id !== CHANGE && r.value["project"] === project(f)[0]?.id);
const milestones = (v: unknown): readonly Milestone[] => listOf(v);
/** What else people are asked to do, with its dates, as the person is shown it. */
const besides = (f: Facts): string => {
  const say = (rs: readonly Rec[]): string => rs.map((r) => `${String(r.value["name"])}, ${String(r.value["starts"] ?? "no first day set")} to ${String(r.value["ends"] ?? "no last day set")}`).join("; ");
  const now = having(f, StrategicInitiative, "active"), later = having(f, StrategicInitiative, "proposed");
  return `${now.length ? `Also under way: ${say(now)}.` : "Nothing else big is under way."}${later.length ? ` This may come too, and need not be waited for: ${say(later)}.` : ""}`;
};

const somebodyReached: Guard = { says: `${ENTRIES} holds an entry for somebody the new way reaches`, reads: [ENTRIES], holds: (f) => reached(f).length > 0 };
const projectPlanned: Guard = { says: `${PROJECTS} holds the project that sets up the place, and it is not called off`, reads: [PROJECTS], holds: (f) => project(f).length > 0 };

const [listMoves, chooseMove] = decision({
  id: MOVE, question: "How do we bring everyone over to the new way of keeping knowledge?", title: "List the ways to bring people over", reads: [DecisionRecord, ProjectStakeholderRegister], ways: "options", prompt: prompts.waysToMove,
  inputs: (f) => ({ way_chosen: chosen(f), people_reached: show(reached(f), "name", "attitude", "headcount") }),
  choose: "Choose how people are brought over",
  asks: { id: "move", text: "Which way of moving do you choose, why would it still hold a month after the first day, and who decided it?" },
});
const [trainingAsked, trainingTold] = requestInTheirWords({
  title: "Prepare the ask for training for the move", from: "13.5.1.8", wants: TrainingPlan, subject: TRAINING, reads: [ProjectStakeholderRegister],
  question: { id: "moveTraining", text: "What must somebody learn only because of the move, who is it, how is it taught, and before which day? Say no when the training for keeping knowledge teaches all of it." },
  due: (f) => [{ basis: basisOf(ProjectStakeholderRegister, reached(f)) }],
});

export const change = activity({
  title: "Develop change management approaches",
  entry: both(wayChosen, somebodyReached, projectPlanned),
  exit: leftBehind("a person decided how people are brought over, and the project holds the reason and the dates", [
    { record: DecisionRecord, which: (r) => r.id === MOVE, fields: [...DECIDED, "options"] },
    { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(LEARNER) && ["project", "influence", "attitude_needed"].some((k) => r.value[k] !== undefined), fields: ["project", "influence", "attitude_needed"], unless: "the move counts on nobody in particular" },
    { record: Project, which: isTheProject, fields: ["problem", "milestones"] },
    { record: Request, which: requestsFor(TrainingPlan, TRAINING), fields: RAISED, unless: "the move asks for no training of its own" },
    { record: OrganizationalChange, which: (r) => r.id === CHANGE, fields: ["id", "project", "current_state", "future_state", "covers", "status"], unless: "another record says already how work changes under this project" },
  ], [StrategicInitiative]),
  tasks: {
    "13.5.1.8.N1": listMoves,
    "13.5.1.8.N2": chooseMove,
    "13.5.1.8.N3": task.person({
      title: "Say on whom the move counts", act: modify(ProjectStakeholderRegister, ["project", "influence", "attitude_needed"], { ids: [LEARNER] }), reads: [ProjectStakeholderRegister, Project],
      asks: { id: "countsOn", text: "Does the move count on this person, or could they hold it up? If so, how much would the others follow them if they kept to the old way, and do they have to lead it, back it, or only not stand in the way? If not, say no." },
      only: (r, f) => isReached(r) && r.value["project"] === undefined && project(f).length > 0,
      fill: ["influence", "attitude_needed"], confirm: (_r, f) => ({ project: project(f)[0]?.id }),
    }),
    "13.5.1.8.N4": task.person({
      title: "Say why people move, and when", act: modify(Project, ["problem", "milestones"], { ids: [PROJECT] }), reads: [Project], mayRead: [StrategicInitiative],
      asks: { id: "dates", text: "What goes wrong today because of how knowledge is kept? When does the first person start, when does everyone, and when does the old way stop? Add these dates to the ones already there." },
      only: isTheProject, shows: (_r, f) => besides(f), fill: ["problem", "milestones"], confirm: {}, partsStay: true,
      refuses: (r) => {
        const kept = new Set(milestones(r.value["milestones"]).map((m) => m.id)), gone = milestones(r.asked?.["milestones"]).filter((m) => !kept.has(m.id));
        return gone.length ? `the project already has these dates, so leave them in: ${gone.map((m) => m.name).join(", ")}` : null;
      },
    }),
    "13.5.1.8.N5": trainingAsked,
    "13.5.1.8.N6": { ...trainingTold, shows: (_r, f) => `What each has to learn already: ${reached(f).map((r) => `${String(r.value["name"])}: ${String(r.value["needs"] ?? "nothing written")}`).join(" ")}` },
    "13.5.1.8.N7": leaving(task.worker.generate({
      title: "Say how things are once people work the new way", act: create(OrganizationalChange, "id", { ids: [CHANGE] }), reads: [DecisionRecord, Project], mayRead: [OrganizationalChange], prompt: prompts.afterTheMove, fills: ["future_state"],
      each: (f) => (describedAlready(f) ? [] : project(f).map((p) => ({ about: CHANGE, inputs: { way_chosen: chosen(f), project: show([p], "name", "purpose") }, fixed: { id: CHANGE, project: p.id, status: "proposed" } }))),
    }), ["current_state", "covers"]),
    "13.5.1.8.N8": task.person({
      title: "Say how knowledge is kept today, and what changes", act: create(OrganizationalChange, "id", { ids: [CHANGE] }), reads: [DecisionRecord, Project], mayRead: [OrganizationalChange], only: (r) => r.id === CHANGE,
      asks: { id: "whatChanges", text: "How do people keep and find what we know today? Which rules, ways of working and roles change, and what becomes different about each?" }, fill: ["current_state", "covers"], confirm: {},
    }),
  },
});
