// 13.3.4.1 "Define the quality strategy", as ./writes.ts says.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { goals, inUse, listOf, show, textOf } from "./parts.ts";

export const prompts = {
  waysToQuality: {
    id: "waysToQuality",
    text: "List the ways this business could make sure its work is good. Give at least two, each in one plain sentence. Each must serve the goals, fit how the work is done today, and break nothing on the list of what the business will not do. Where one thing makes a way hard to keep up, say it in the same sentence. When no values are given, say in one of the ways that no values were read. When no processes are given, write the ways for any kind of work. Work that is no longer done is named only so that no way rests on it. When a process looks after quality already, build on it. Do not say which way is best, because a person chooses.",
  },
  whatQualityBrings: {
    id: "whatQualityBrings",
    text: "Say in one plain sentence what the business gets from looking after the quality of its work, for the goals you are given. Say nothing about how it is done, because a person says that.",
  },
  qualityPromise: {
    id: "qualityPromise",
    text: "Say what good work means in this business and what promise about it can be made to customers, for a policy on quality. Rest it on the goals and the values you are given, and on what the business will not do. When no values are given, say that no values were read and that the promise rests on the goals alone. State no rule as already agreed.",
  },
} as const;

const WAY = "how-we-reach-good-quality", KEEP = "keep-quality-up";
const RIGHTS = "work-that-is-not-good-enough", SKILLS = "way-to-good-quality", PROMISE = "quality-promise";
const values = (f: Facts) => all(f, Values).map((r) => ({ values: r.value["values"], will_not: r.value["will_not"] }));
/** Everyone who answers for the goals or the work, or does a step of it. */
const people = (f: Facts): ReadonlySet<string> => new Set([
  ...[...goals(f), ...inUse(f)].flatMap((r) => textOf(r, "owner") ?? []),
  ...inUse(f).flatMap((r) => listOf<{ readonly by?: string }>(r, "steps").flatMap((s) => s.by ?? [])),
]);
/** Work nobody does that way any more. */
const dropped = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "retired");
const itself = (id: string) => (r: Rec): boolean => r.id === id;

export const defineTheQualityStrategy = activity({
  title: "Define the quality strategy",
  entry: { says: `${placeOf(Goal)} holds a goal that stands`, reads: [placeOf(Goal)], holds: (f) => goals(f).length > 0 },
  exit: leftBehind("a person chose the way to good quality, one process keeps it up, and the promise to customers is asked for", [
    { record: DecisionRecord, which: (r) => r.id === WAY, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Process, which: (r, f) => r.id === KEEP && !inUse(f).includes(r), fields: ["id", "name", "purpose", "owner", "trigger", "steps", "outputs", "status"], unless: "a process keeps quality up already" },
    { record: Request, which: requestsFor(Policy, PROMISE), fields: RAISED },
    { record: Request, which: requestsFor(DecisionRights, RIGHTS), fields: RAISED, unless: "one person does all the work" },
    { record: Request, which: requestsFor(Skill, SKILLS), fields: RAISED, unless: "nobody lacks a skill" },
  ], [Values]),
  tasks: {
    "13.3.4.1.N1": leaving(task.worker.generate({
      title: "List the ways to make sure the work is good", act: create(DecisionRecord, "id", { ids: [WAY] }), reads: [Goal], mayRead: [Values, Process],
      prompt: prompts.waysToQuality, fills: ["options"],
      each: (f) => [{
        about: WAY, inputs: { goals: show(goals(f), "statement", "measures"), values: values(f), processes: show(inUse(f), "name", "steps"), no_longer_done: show(dropped(f), "name") },
        fixed: { id: WAY, question: "How will we make sure our work is good?", status: "open" },
      }],
    }), ["answer", "reasons", "decided_by"]),
    "13.3.4.1.N2": task.person({
      title: "Choose the way to good quality", act: create(DecisionRecord, "id", { ids: [WAY] }), reads: [Goal], mayRead: [Values, Process], only: itself(WAY),
      asks: { id: "way", text: "Which way do you choose? Why should it work here, and what is the main thing that could stop it? Who made this decision?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.3.4.1.N3": leaving(task.worker.generate({
      title: "Prepare the process that keeps quality up", act: create(Process, "id", { ids: [KEEP] }), reads: [Goal], mayRead: [Process], prompt: prompts.whatQualityBrings, fills: ["purpose"],
      each: (f) => (all(f, Process).some(itself(KEEP)) ? [] : [{
        about: KEEP, inputs: { goals: show(goals(f), "statement") },
        fixed: { id: KEEP, name: "Keep quality up", outputs: ["The quality figures as read", "What will be changed"], status: "draft" },
      }]),
    }), ["owner", "trigger", "steps"]),
    "13.3.4.1.N4": task.person({
      title: "Say how quality is kept up", act: create(Process, "id", { ids: [KEEP] }), reads: [Goal], mayRead: [Process], only: (r, f) => r.id === KEEP && !inUse(f).some(itself(KEEP)),
      asks: { id: "keep", text: "Who answers for quality? How often will you sit down and look at it, and what should make you do it sooner? What is done each time, by whom, and where must somebody stop and check?" },
      fill: ["owner", "trigger", "steps"], confirm: {},
    }),
    "13.3.4.1.N5": request({
      title: "Ask for the policy that holds the promise on quality", from: "13.3.4.1", wants: Policy, subject: PROMISE, reads: [Goal], mayRead: [Values], prompt: prompts.qualityPromise,
      due: (f) => [{ inputs: { goals: show(goals(f), "statement"), values: values(f) }, basis: [...basisOf(Goal, goals(f)), ...basisOf(Values, all(f, Values))] }],
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for rights over work that is not good enough", from: "13.3.4.1", wants: DecisionRights, subject: RIGHTS, reads: [Goal], mayRead: [Process],
      question: { id: "rights", text: "Who may stop work that is not good enough? Who may let it go out anyway? Who may change the standard?" },
      due: (f) => (people(f).size > 1 ? [{ basis: [...basisOf(Goal, goals(f)), ...basisOf(Process, inUse(f))] }] : []),
    }).map((t, n) => [`13.3.4.1.N${6 + n}`, t])),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the skills the chosen way needs", from: "13.3.4.1", wants: Skill, subject: SKILLS, reads: [Goal],
      question: { id: "skills", text: "What must somebody be able to do for the way you chose, who cannot do it yet? Say no when nobody lacks anything." },
      due: (f) => [{ basis: basisOf(Goal, goals(f)) }],
    }).map((t, n) => [`13.3.4.1.N${8 + n}`, t])),
  },
});
