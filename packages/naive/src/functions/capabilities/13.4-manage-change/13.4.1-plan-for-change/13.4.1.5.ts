// 13.4.1.5 "Define scope". It does what ./writes.ts says of it, and makes the record of the change the others add to.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { all, leftBehind, stillToSay } from "../../activity-parts.ts";
import { type Covered, DECIDED, goalsOf, holds, listIn, processRoute, projects, show, stands, wordsIn } from "./the-change.ts";

export const prompts = {
  produces: {
    id: "produces",
    text: "List each thing this change will leave behind once it is done, such as a new way of doing a step, a form or a tool. Read what the change is for, and the steps and results of the work it could touch. Each is one plain sentence about something a person could point at. When no process is given, use the name and purpose of the change alone. Leave out work that is no longer done.",
  },
  howFar: {
    id: "howFar",
    text: "A person is about to decide how far a change reaches. Write the question they answer in one plain sentence. As the options, write a narrow, a middle and a wide version of the change, in that order, each in one or two sentences. For each, name the steps it changes when processes are given, and say what it does for the goal when a goal is given. Leave either out when it is not given. Bring back no work that is no longer done, and judge nothing by a goal that was given up. Do not say which you would choose.",
  },
  altersAndLeaves: {
    id: "altersAndLeaves",
    text: "A person has decided how far a change reaches. From their decision, list each process, group, place or tool it alters, and what becomes different about it. For a process you are given, write its route exactly as given. For anything else, write its name in plain words. Then list what they said stays as it is. Add nothing they did not decide.",
  },
} as const;

const SCOPE = "scope-of-change-", CHANGE = "change-of-";
const inUse = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "active");
/** Work nobody does any more. The worker is told of it so that no version brings it back. */
const dropped = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "retired");
const givenUp = (f: Facts, project: Rec): readonly Rec[] => goalsOf(all(f, Goal), project).filter((g) => g.value["status"] === "dropped");
const goals = (f: Facts, project: Rec): readonly Rec[] => goalsOf(all(f, Goal), project).filter(stands);
const names = (rs: readonly string[]): string => rs.join(" and ");
/** What the versions were measured against and judged by, or that it was not there. */
const restsOn = (f: Facts, project: Rec): string => {
  const steps = inUse(f), aims = goals(f, project), gone = givenUp(f, project);
  const judged = aims.length ? `Judged by the goal ${names(aims.map((g) => g.id))}.` : gone.length ? `The goal ${names(gone.map((g) => g.id))} was dropped, so it was not used.` : "No goal was there to judge by.";
  return `${steps.length ? `Measured against the steps of ${names(steps.map((p) => wordsIn(p, "name")))}.` : "No process in use was there to measure against."} ${judged}`;
};
const chosen = (f: Facts, project: Rec): Rec | undefined => all(f, DecisionRecord).find((d) => d.id === `${SCOPE}${project.id}` && d.value["status"] === "decided");
const recorded = (f: Facts, project: Rec): boolean => all(f, OrganizationalChange).some((c) => c.value["project"] === project.id);

export const defineScope = activity({
  title: "Define scope",
  entry: holds([Project], "a change that was not called off", (f) => projects(f).length > 0),
  exit: leftBehind("the project says what the change is for and when it is done, a person decided how far it reaches, and the change has its record", [
    { record: Project, which: (r, f) => projects(f).includes(r), fields: ["problem", "purpose", "deliverables", "assumes", "acceptance"] },
    { record: DecisionRecord, which: (r) => r.id.startsWith(SCOPE), fields: [...DECIDED, "note", "provenance"] },
    { record: OrganizationalChange, which: (r, f) => r.value["project"] === undefined || projects(f).some((p) => p.id === r.value["project"]), fields: ["id", "project", "status", "covers", "leaves_out", "approach"] },
  ], [Process, Goal]),
  tasks: {
    "13.4.1.5.N1": task.worker.generate({
      title: "List what the change will produce", act: modify(Project, ["deliverables"]), reads: [Project], mayRead: [Process], prompt: prompts.produces, fills: ["deliverables"],
      each: (f) => projects(f).map((p) => ({ about: p.id, inputs: { change: show([p], "name", "purpose", "problem", "deliverables"), processes: show(inUse(f), "name", "steps", "outputs"), no_longer_done: show(dropped(f), "name", "outputs") }, fixed: { id: p.id } })),
    }),
    "13.4.1.5.N2": task.person({
      title: "Say what the change is for and when it is done", act: modify(Project, ["problem", "purpose", "assumes", "acceptance"]), reads: [Project],
      asks: { id: "whatFor", text: "What is wrong today, or what is the chance, and why can it not wait? What will be better for the business once this change is in, in one sentence? What are you taking for granted, and what limits must it stay inside? What would you check before you call it done, and who says yes?" },
      fill: ["problem", "purpose", "assumes", "acceptance"], confirm: () => ({}), only: (r, f) => projects(f).some((p) => p.id === r.id),
    }),
    "13.4.1.5.N3": leaving(task.worker.generate({
      title: "Write a narrow, a middle and a wide version", act: create(DecisionRecord, "id", { ids: [SCOPE] }), reads: [Project], mayRead: [Process, Goal], prompt: prompts.howFar, fills: ["question", "options"],
      each: (f) => projects(f).map((p) => {
        const id = `${SCOPE}${p.id}`;
        return { about: id, inputs: { change: show([p], "name", "purpose", "deliverables"), processes: show(inUse(f), "name", "steps"), goals: show(goals(f, p), "statement"), no_longer_done: show(dropped(f), "name"), goals_given_up: show(givenUp(f, p), "statement") }, fixed: { id, status: "open", note: restsOn(f, p) } };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.4.1.5.N4": task.person({
      title: "Decide how far the change reaches", act: create(DecisionRecord, "id", { ids: [SCOPE] }), reads: [Project],
      only: stillToSay([SCOPE], ["answer", "reasons", "decided_by"]), asks: { id: "scope", text: "Which version do you choose, and what stays as it is? Why not the narrower one, and why not the wider one? Who made this decision? A yes approves this scope as it is written here." },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }), shows: (r) => wordsIn(r, "note"),
    }),
    "13.4.1.5.N5": leaving(task.worker.generate({
      title: "Write down what the change alters and what it leaves", act: create(OrganizationalChange, "id", { ids: [CHANGE] }), reads: [Project], mayRead: [Process, DecisionRecord], prompt: prompts.altersAndLeaves, fills: ["covers", "leaves_out"],
      each: (f) => projects(f).flatMap((p) => {
        const d = chosen(f, p), id = `${CHANGE}${p.id}`;
        return d === undefined || recorded(f, p) ? [] : [{
          about: id, inputs: { change: p.value["name"], decided: show([d], "question", "options", "answer", "reasons"), processes: inUse(f).map((r) => ({ route: processRoute(r.id), name: r.value["name"], steps: r.value["steps"] })) }, fixed: { id, project: p.id, status: "proposed" },
        }];
      }),
      refuse: (d, f) => {
        const known = all(f, Process).map((r) => processRoute(r.id)), strange = listIn<Covered>(d, "covers").map((c) => c.what).filter((w) => w.startsWith(processRoute("")) && !known.includes(w));
        return strange.length ? `${strange.join(" and ")} is not the route of a process you were given` : null;
      },
    }), ["approach"]),
    "13.4.1.5.N6": task.person({
      title: "Say how people are helped through the change", act: create(OrganizationalChange, "id", { ids: [CHANGE] }), reads: [Project],
      only: stillToSay([CHANGE], ["approach"]), asks: { id: "approach", text: "This is what the change alters and what stays, as you decided it. How will you help people through it, and what do you promise them while it goes on?" }, fill: ["approach"], confirm: {},
    }),
  },
});
