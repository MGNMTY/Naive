// capabilities 13.8.1 "Identify needs from stakeholders". It does what ./writes.ts says of it: a person says what they want
// to know, and it stands as a proposed project, with the choice it is for and the people who will use the answer.

import { e13_8_1 } from "./element.ts";
import { create } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { claims, show } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whatItBrings: {
    id: "whatItBrings",
    text: "Somebody wants a question answered with data. Say in one sentence what the business gets from knowing the answer, tied to the aim it belongs to and to the work under way that it would help. Use only the aims, the work and the choice you are given. When there is no aim, write it from the work under way, and when there is no such work, from the aim. When there is neither, say only that it helps to make the choice. What is listed as dropped is no longer wanted, so do not name it.",
  },
} as const;

const CHOICE = "choice-waiting-on-a-study", STUDY = "study";
const choiceOf = (f: Facts): string => `${CHOICE}-${f.today}`;
const isStudy = (r: Rec): boolean => /^study-\d{4}-\d\d-\d\d$/.test(r.id);
/** The project proposed last: the ids end in the day, so the highest is the newest. */
const proposed = (f: Facts): Rec | undefined => all(f, Project).filter(isStudy).toSorted((a, b) => (a.id < b.id ? -1 : 1)).at(-1);
const active = (f: Facts, type: typeof Goal | typeof StrategicInitiative): readonly Rec[] => all(f, type).filter((r) => r.value["status"] === "active");
const dropped = (f: Facts, type: typeof Goal | typeof StrategicInitiative): readonly Rec[] => all(f, type).filter((r) => r.value["status"] === "dropped");
/** The aim the project serves. With several under way no rule can tell which one it is, so none is named. */
const aim = (f: Facts): Rec | undefined => { const goals = active(f, Goal); return goals.length === 1 ? goals[0] : undefined; };

/** The two entries for the people beside the sponsor, and which of them each is. */
const PEOPLE = { asks: "whoever asked the question", uses: "whoever else will use the answer" } as const;
const isEntry = (r: Rec): boolean => /^(asks|uses)-study-/.test(r.id);
/** Every input can be done without: the question comes from a person. */
const whenAsked: Guard = { says: "somebody asked for a question to be answered", reads: [], holds: () => true };

export const program = process(e13_8_1, {
  title: "Identify needs from stakeholders",
  activities: {
    "13.8.1.N1": activity({
      title: "Identify needs from stakeholders",
      entry: whenAsked,
      exit: leftBehind("the question stands as a proposed project, with the choice it is for and the people who will use the answer", [
        { record: DecisionRecord, which: (r) => r.id.startsWith(CHOICE), fields: ["id", "question", "status"], unless: "the choice waits as an open decision already" },
        {
          record: Project, which: (r, f) => r.id === proposed(f)?.id, fields: ["id", "status", "name", "purpose", "problem", "sponsor", "deliverables", "informs"],
          wrong: (r, f) => (aim(f) && r.value["serves"] === undefined ? "has no serves, and one aim is under way" : null),
        },
        { record: ProjectStakeholderRegister, which: isEntry, fields: ["id", "name", "role", "interest", "needs", "project"], unless: "nobody beside the sponsor asks or will use the answer" },
      ], [Goal, StrategicInitiative, Bet]),
      tasks: {
        "13.8.1.N1.N1": leaving(task.code.compute({
          title: "Open the choice the answer is for", act: create(DecisionRecord, "id", { ids: [CHOICE] }), reads: [],
          compute: (f) => [{ id: choiceOf(f), value: { id: choiceOf(f), status: "open" } }],
        }), ["question"]),
        "13.8.1.N1.N2": task.person({
          title: "Say what the answer is for", act: create(DecisionRecord, "id", { ids: [CHOICE] }), reads: [],
          asks: { id: "choice", text: "What will you decide or do once you have the answer? Put it as a question. Say no when that choice already waits as an open decision." },
          fill: ["question"], confirm: {}, only: (r) => r.id.startsWith(CHOICE),
        }),
        "13.8.1.N1.N3": leaving(task.worker.generate({
          title: "Propose the project", act: create(Project, "id", { ids: [STUDY] }), reads: [], mayRead: [DecisionRecord, Goal, StrategicInitiative], prompt: prompts.whatItBrings, fills: ["purpose"],
          each: (f) => {
            const id = `${STUDY}-${f.today}`, goal = aim(f);
            return [{
              about: id, fixed: { id, status: "proposed", ...(goal ? { serves: [goal.id] } : {}) },
              inputs: {
                choice: show(all(f, DecisionRecord).filter((r) => r.id === choiceOf(f)), "question"),
                aims: show(active(f, Goal), "statement"), work_under_way: show(active(f, StrategicInitiative), "name", "why"),
                dropped: [...show(dropped(f, Goal), "statement"), ...show(dropped(f, StrategicInitiative), "why")],
              },
            }];
          },
        }), ["name", "problem", "sponsor", "deliverables", "informs"]),
        "13.8.1.N1.N4": task.person({
          title: "Say what you want to know", act: create(Project, "id", { ids: [STUDY] }), reads: [], mayRead: [Bet, DecisionRecord],
          asks: { id: "question", text: "What do you want to know, in your own words, and what shall we call this piece of work? Who wants it answered enough to back it? What should the answer look like: one figure, a table, a page? Which open decision is it for, by its id?" },
          fill: ["name", "problem", "sponsor", "deliverables", "informs"], confirm: {}, only: isStudy,
          shows: (_r, f) => {
            const choice = all(f, DecisionRecord).find((r) => r.id === choiceOf(f)), held = claims(f).standing.map((r) => String(r.value["statement"]));
            return [choice ? `The choice you just gave is the decision ${choice.id}.` : "", held.length ? `The business already holds these claims, and one may answer the question: ${held.join("; ")}.` : "No claim is on record to compare the question with."].filter(Boolean).join(" ");
          },
        }),
        "13.8.1.N1.N5": leaving(task.code.compute({
          title: "Make an entry for each person beside the sponsor", act: create(ProjectStakeholderRegister, "id", { ids: ["asks-study", "uses-study"] }), reads: [Project],
          compute: (f) => { const p = proposed(f); return p ? Object.keys(PEOPLE).map((part) => ({ id: `${part}-${p.id}`, value: { id: `${part}-${p.id}`, project: p.id } })) : []; },
        }), ["name", "role", "interest", "needs"]),
        "13.8.1.N1.N6": task.person({
          title: "Say who asks and who will use the answer", act: create(ProjectStakeholderRegister, "id", { ids: ["asks-study", "uses-study"] }), reads: [Project],
          asks: { id: "people", text: "Beside the sponsor, who is asking, and who else will use the answer? For each, say who they are, whether they ask, use the answer or both, what they stand to gain or lose by it, and what it must tell them before they can act. Say no to an entry nobody fits. One person who does both needs only the first." },
          fill: ["name", "role", "interest", "needs"], confirm: {}, only: isEntry,
          shows: (r) => `This entry is for ${r.id.startsWith("asks-") ? PEOPLE.asks : PEOPLE.uses}.`,
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
});
