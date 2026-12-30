// 13.4.1.6 "Understand current state". It does what ./writes.ts says of it.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor, stillToSay } from "../../activity-parts.ts";
import { agree, changeIsKnown, entries, hasMeasure, holds, listIn, moves, notRetired, projects, show, touched, touchedBy, wordsIn } from "./the-change.ts";

export const prompts = {
  whatIsWrong: {
    id: "whatIsWrong",
    text: "Say what is wrong with the way this work is done today. Begin with the words that are there already, exactly as they stand, because the sponsor gave them. Then add the figures of each process: how many times it was done, up to which day, and how many days it took. Then add what people said about it, without a name. When nobody said anything, write that nobody who does the work or waits for it was heard yet. When the words already give these figures and what people said, give them back unchanged.",
  },
  causes: {
    id: "causes",
    text: "Name each cause of what is wrong with this process. A cause is a condition, such as a step where work waits, and never a person. For each, write what shows it: a step, a figure or something people said. Use only what you are given. When it shows no cause, write one entry that says the cause is not known yet, and what is there to go by.",
  },
  unwrittenRules: {
    id: "unwrittenRules",
    text: "This process names no rule it is governed by. Ask for its rules to be written down as they stand: read who does each step, and say which rules everybody seems to follow without anybody having written them. Say that they are read from the steps and still have to be confirmed. Say that they are wanted so that a change can keep each one or drop it on purpose.",
  },
} as const;

const DAYS = "days-from-start-to-finish", BEFORE = "before-change-";
const SEATS = "seats-that-do-the-work-today", RULES = "unwritten-rules-of-the-work-today";
type Measures = { readonly runs?: number; readonly cycle_time_days?: number | null; readonly as_of?: string };
const measures = (r: Rec): Measures => { const m = r.value["measures"]; return typeof m === "object" && m !== null ? m : {}; };
const counted = (r: Rec): boolean => { const m = measures(r); return (m.runs ?? 0) > 0 && typeof m.cycle_time_days === "number" && m.as_of !== undefined; };
/** The processes the changes under way touch. */
const work = (f: Facts): readonly Rec[] => touchedBy(f, moves(f));
const readingId = (r: Rec): string => `${DAYS}-${r.id}-${measures(r).as_of ?? ""}`;
/** What people have said about the changes that touch a process. */
const heard = (f: Facts, r: Rec): readonly Rec[] => moves(f).filter((m) => touched(f, m.change).includes(r)).flatMap((m) => entries(f, m.project.id)).filter((e) => listIn(e, "feedback").length > 0);

export const understandCurrentState = activity({
  title: "Understand current state",
  entry: both(
    holds([Project], "a change that has not ended", (f) => projects(f).length > 0),
    changeIsKnown,
    holds([Process, OrganizationalChange, Project], "a process the change covers, and each one says how many times it was done and how long it took", (f) => work(f).length > 0 && work(f).every(counted)),
    notRetired("how long work takes", () => [DAYS]),
  ),
  exit: leftBehind("a dated figure says how the work goes today, the project says what is wrong with it, and a person judged it", [
    { record: Process, which: (r, f) => work(f).includes(r), fields: ["steps"] },
    { record: Project, which: (r, f) => moves(f).some((m) => m.project === r), fields: ["problem"] },
    { record: MetricReading, which: (r) => r.id.startsWith(`${DAYS}-`), fields: ["id", "metric", "as_of", "value", "count", "entity", "source"] },
    { record: Metric, which: (r) => r.id === DAYS, fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function"], unless: "the measure is there already" },
    { record: Request, which: requestsFor(OrgUnit, SEATS), fields: RAISED, unless: "everybody who does the work has a seat written down" },
    { record: Request, which: requestsFor(Policy, RULES), fields: RAISED, unless: "each process names the rules it is governed by" },
    { record: PerformanceAssessment, which: (r) => r.id.startsWith(BEFORE), fields: ["id", "subject", "record", "assessed_on", "assessed_by", "judgement", "readings", "causes"] },
  ], [ProjectStakeholderRegister]),
  tasks: {
    "13.4.1.6.N1": task.person({
      title: "Say how the work is really done", act: modify(Process, ["steps"]), reads: [Process, OrganizationalChange, Project],
      asks: { id: "reallyDone", text: "Think of the last time this was done. What happened first, what came next, and who did each part? Say no if it went as it is written." },
      fill: ["steps"], confirm: () => ({}), only: (r, f) => work(f).some((p) => p.id === r.id),
    }),
    "13.4.1.6.N2": task.worker.generate({
      title: "Add the figures and what people say to what is wrong", act: modify(Project, ["problem"]), reads: [Project, Process, OrganizationalChange], mayRead: [ProjectStakeholderRegister], prompt: prompts.whatIsWrong, fills: ["problem"],
      each: (f) => moves(f).filter((m) => touched(f, m.change).length > 0).map(({ change, project }) => ({
        about: project.id, inputs: { change: project.value["name"], problem: project.value["problem"], processes: show(touched(f, change), "name", "measures"), said: entries(f, project.id).flatMap((e) => listIn(e, "feedback")) }, fixed: { id: project.id },
      })),
      refuse: (d, f) => { const before = wordsIn(projects(f).find((p) => p.id === d.id), "problem"); return wordsIn(d, "problem").startsWith(before) ? null : "it does not begin with the words that were there, and the sponsor gave those"; },
    }),
    "13.4.1.6.N3": agree(modify(Project, ["problem"]), "problemIsRight", "Agree to what is wrong today", "what is wrong today"),
    "13.4.1.6.N4": task.code.compute({
      title: "Define the measure of how long work takes", act: create(Metric, "id", { ids: [DAYS] }), reads: [Process], mayRead: [Metric],
      compute: (f) => (hasMeasure(f, DAYS) ? [] : [{ id: DAYS, value: {
        id: DAYS, name: "Days from start to finish", information_need: "How long does this work take from the moment it is asked for?", kind: "derived", entity: "process", attribute: "days from what starts it to done", unit: "days",
        measurement_function: "the middle value of the days each run in the period took",
      } }]),
    }),
    "13.4.1.6.N5": task.code.compute({
      title: "Read how long the work took", act: create(MetricReading, "id", { ids: [`${DAYS}-`] }), reads: [Process, OrganizationalChange, Project],
      compute: (f) => work(f).filter(counted).map((r) => { const m = measures(r), id = readingId(r); return { id, value: { id, metric: DAYS, as_of: m.as_of, value: m.cycle_time_days, count: m.runs, entity: r.id, source: "the process record" } }; }),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the seats that do the work", from: "13.4.1.6", wants: OrgUnit, subject: SEATS, reads: [Process, OrganizationalChange, Project],
      question: { id: "seatsToday", text: "Does anybody who does this work have no seat written down? Say who does which part, and who each of them answers to. Say no when every seat is written down." },
      due: (f) => work(f).map((r) => ({ of: r.id, basis: basisOf(Process, [r]) })),
    }).map((t, n) => [`13.4.1.6.N${6 + n}`, t])),
    "13.4.1.6.N8": request({
      title: "Ask for the rules nobody has written down", from: "13.4.1.6", wants: Policy, subject: RULES, reads: [Process, OrganizationalChange, Project], prompt: prompts.unwrittenRules,
      due: (f) => work(f).filter((r) => !listIn(r, "governed_by").length).map((r) => ({ of: r.id, inputs: { process: show([r], "name", "steps", "governed_by") }, basis: basisOf(Process, [r]) })),
    }),
    "13.4.1.6.N9": leaving(task.worker.generate({
      title: "Name the causes of what is wrong", act: create(PerformanceAssessment, "id", { ids: [BEFORE] }), reads: [Process, OrganizationalChange, Project], mayRead: [ProjectStakeholderRegister], prompt: prompts.causes, fills: ["causes"],
      each: (f) => work(f).filter(counted).map((r) => {
        const id = `${BEFORE}${r.id}-${f.today}`;
        return {
          about: id, inputs: { process: show([r], "name", "steps", "measures"), said: heard(f, r).flatMap((e) => listIn(e, "feedback")) },
          fixed: { id, subject: `${wordsIn(r, "name")} as it is done today`, record: `${Process.id}/${r.id}`, assessed_on: f.today, readings: [readingId(r)] },
        };
      }),
    }), ["assessed_by", "judgement"]),
    "13.4.1.6.N10": task.person({
      title: "Judge how the work goes today", act: create(PerformanceAssessment, "id", { ids: [BEFORE] }), reads: [Process],
      only: stillToSay([BEFORE], ["assessed_by", "judgement"]), asks: { id: "judgeToday", text: "These are the causes the records point to. Does this work do what it should today: yes, partly, no, or can nobody tell yet? Who judges this? A yes takes the causes as they are written." },
      fill: ["assessed_by", "judgement"], confirm: (_r, f) => ({ assessed_on: f.today }),
    }),
  },
});
