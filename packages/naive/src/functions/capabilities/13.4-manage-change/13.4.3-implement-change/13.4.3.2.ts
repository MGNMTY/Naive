// 13.4.3.2: the draft of the new way of working is finished, measured and tied to the systems it needs (./writes.ts).

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { changing, entries, show, underWay } from "./change.ts";

export const prompts = {
  finishTheDraft: {
    id: "finishTheDraft",
    text: "Finish this draft of a new way of working, so that people could work by it. You are given the draft, the way in use today that it replaces, the changes under way and the outside systems on record.\n\nWrite name: the work in a few words, so that staff can tell it from the way in use today. Write purpose: what it must achieve and for whom. Write trigger: what starts it in the new way. Write inputs: what it takes in, without anything the new steps no longer use.\n\nWrite steps, worked back from the result. Keep the id of a step that stays. Each step says what is done in do and who does it in by. In uses, name an outside system only by an id you are given. When no system is on record, name it in plain words in do and leave uses out. Set control_point to true on a step where a mistake is caught before it reaches the customer. Leave out a step that is kept only because it was always there. When a system a step relies on is failing, say in that step what to do by hand while it is down.\n\nUse only what the records say. Where they do not say who does a step, name whoever owns the process.",
  },
  doesItsJob: {
    id: "doesItsJob",
    text: "Name the one measure that would show whether this new way of working does its job. Write name: what is counted, in a few words. Write information_need: one question that asks whether the new way does better on what was wrong before. Do not count how many people use it, because another measure does that. When the change does not say what was wrong, ask whether the process does what its purpose says. Set no figure, because a person sets it.",
  },
  systemChange: {
    id: "systemChange",
    text: "Ask for the change to the outside systems that this new way of working needs. Say in plain sentences what has to change in which system, who gets it first and who after them, what would make you stop, and how to go back to the old way. Say by when it is needed when the change has a day it starts. When a system is failing, ask first for it to be mended. Use only the steps, systems and results you are given. Where they do not say who goes first, propose a small group and say that it is a proposal.",
  },
} as const;

const PROCESSES = placeOf(Process);
/** Whether a process is a draft that 13.4.1.7 made of a new way of working: it is named after the one it replaces, and nobody has approved it. */
const isNewWay = (r: Rec): boolean => r.value["status"] === "draft" && typeof r.value["replaces"] === "string" && r.id === `${r.value["replaces"]}-next`;
const newWays = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => isNewWay(r) && entries(r.value["steps"]).length > 0);
const drafted: Guard = { says: `${PROCESSES} holds a first draft of the new way of working, with its steps`, reads: [PROCESSES], holds: (f) => newWays(f).length > 0 };
const today = (r: Rec, f: Facts): Rec | undefined => all(f, Process).find((p) => p.id === r.value["replaces"]);

const usedBy = (r: Rec): readonly unknown[] => entries(r.value["steps"]).flatMap((s) => (Array.isArray(s["uses"]) ? s["uses"] : []));
const connections = (r: Rec, f: Facts): readonly Rec[] => all(f, Connection).filter((c) => usedBy(r).includes(c.id));
/** What the new way takes over as it stands from the one it replaces. */
const TAKEN_OVER = ["customers", "governed_by"] as const;
const takenOver = (r: Rec, f: Facts) => Object.fromEntries(TAKEN_OVER.flatMap((k) => { const v = today(r, f)?.value[k]; return v === undefined ? [] : [[k, v]]; }));
const MEASURE = "does-its-job", measureOf = (r: Rec): string => `${MEASURE}-${r.id}`;
const WANTED = "new-way-of-working";

export const reengineer = activity({
  title: "Reengineer business processes and systems",
  entry: both(drafted, changing),
  exit: leftBehind("the draft of the new way is finished, one measure says how well it must do, and any change to a system is asked for", [
    { record: Metric, which: (r) => r.id.startsWith(MEASURE), fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "target", "frequency", "owner"] },
    {
      record: Process, which: isNewWay, fields: ["name", "purpose", "trigger", "inputs", "steps"],
      wrong: (r, f) => {
        const old = today(r, f), lacks = TAKEN_OVER.filter((k) => r.value[k] === undefined && (old === undefined || old.value[k] !== undefined));
        return lacks.length ? `has no ${lacks.join(", ")}, which it takes over from the process it replaces` : all(f, Metric).some((m) => m.id === measureOf(r)) ? null : "no measure says how well it must do";
      },
    },
    { record: Request, which: requestsFor(ChangeRequest, WANTED), fields: RAISED, unless: "no step uses an outside system that is on record" },
  ], [Connection]),
  tasks: {
    "13.4.3.2.N1": task.worker.generate({
      title: "Finish the draft of the new way of working", act: modify(Process, ["name", "purpose", "customers", "trigger", "inputs", "steps", "governed_by"]), reads: [Process, Project], mayRead: [Connection],
      prompt: prompts.finishTheDraft, fills: ["name", "purpose", "trigger", "inputs", "steps"],
      each: (f) => newWays(f).map((r) => ({
        about: r.id,
        inputs: { draft: show([r], "id", "name", "purpose", "owner", "trigger", "inputs", "outputs", "steps", "change_note"), today: show(all(f, Process).filter((p) => p.id === r.value["replaces"]), "name", "purpose", "trigger", "inputs", "steps", "customers"), changes: show(underWay(f), "name", "purpose", "problem", "deliverables"), systems: show(all(f, Connection), "id", "title", "status") },
        fixed: { id: r.id, ...takenOver(r, f) },
      })),
      refuse: (r, f) => {
        const known = [...all(f, Connection).map((c) => c.id), ...all(f, Process).filter((p) => p.id === r.id).flatMap(usedBy)], stranger = usedBy(r).find((u) => !known.includes(u));
        const nobody = entries(r.value["steps"]).find((s) => s["by"] === undefined);
        return !Array.isArray(r.value["inputs"]) ? "it does not say what it takes in" : nobody ? `step ${String(nobody["id"])} does not say who does it` : stranger === undefined ? null : `${String(stranger)} is not a system you were given`;
      },
    }),
    "13.4.3.2.N2": leaving(task.worker.generate({
      title: "Name the measure of whether the new way does its job", act: create(Metric, "id", { ids: [MEASURE] }), reads: [Process, Project], prompt: prompts.doesItsJob, fills: ["name", "information_need"],
      each: (f) => newWays(f).filter((r) => !all(f, Metric).some((m) => m.id === measureOf(r))).map((r) => ({
        about: measureOf(r), inputs: { process: show([r], "name", "purpose", "outputs"), changes: show(underWay(f), "name", "problem") }, fixed: { id: measureOf(r), kind: "indicator", entity: r.id },
      })),
    }), ["attribute", "unit", "target", "frequency", "owner"]),
    "13.4.3.2.N3": task.person({
      title: "Say how well the new way must do", act: create(Metric, "id", { ids: [MEASURE] }), reads: [Process, Project],
      only: stillToSay([MEASURE], ["attribute", "unit", "target", "frequency", "owner"]), asks: { id: "doesItsJob", text: "What one thing would show that the new way works better, and is it a number, days, a percentage or money? What figure is good enough, and is more or less better? How often would you act on it, and who reads it and answers for it?" },
      fill: ["attribute", "unit", "target", "frequency", "owner"], confirm: {},
    }),
    "13.4.3.2.N4": request({
      title: "Ask for the change to the systems", from: "13.4.3.2", wants: ChangeRequest, subject: WANTED, reads: [Process, Project], mayRead: [Connection], prompt: prompts.systemChange,
      due: (f) => newWays(f).flatMap((r) => {
        const uses = connections(r, f);
        return uses.length ? [{
          of: r.id, inputs: { process: show([r], "name", "steps"), changes: show(underWay(f), "name", "deliverables", "starts"), systems: show(uses, "id", "title", "status") },
          basis: [...basisOf(Process, [r]), ...basisOf(Project, underWay(f)), ...basisOf(Connection, uses)],
        }] : [];
      }),
    }),
  },
});
