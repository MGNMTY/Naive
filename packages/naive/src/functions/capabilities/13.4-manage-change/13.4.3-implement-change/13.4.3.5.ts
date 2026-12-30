// 13.4.3.5: a change that is over gets its ending on record, and whoever it touched is to hear it (./writes.ts).

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { all, leftBehind, stillToSay } from "../../activity-parts.ts";
import { entries, losesNone, PROJECTS, show, type Entry } from "./change.ts";

export const prompts = {
  fellShort: {
    id: "fellShort",
    text: "A change is over. You are given one thing it aimed for and the last count of each group. Write note, in one or two plain sentences: what was aimed for and by when, and whether the result reaches it or falls short, and by how much. Use only the figures you are given. When the aim has no figure or no day, say so.",
  },
  lookBack: {
    id: "lookBack",
    text: "A change is over, and this starts the look back at it. Write title: a few words that say it looks back on this change, by its name. Write summary: what was wanted, what came of it and what did not, in a few plain sentences, with the figures you are given. When the change was cancelled, say that it was stopped before the end and what had come of it by then, and say why only when a record says so. Do not guess at causes, blame nobody and name no person.",
  },
} as const;

const READINGS = placeOf(MetricReading), PROCESSES = placeOf(Process), REGISTER = placeOf(ProjectStakeholderRegister);
const LOOK_BACK = "looking-back-on", AFTER = "After the change", RESULT = "-result-";

/** The last count of each group on a measure. A forecast and an earlier closing reading are no count of a group. */
const lastCounts = (metric: unknown, f: Facts): readonly Rec[] => {
  const counted = all(f, MetricReading).filter((r) => r.value["metric"] === metric && (r.value["scenario"] ?? "actual") === "actual" && r.value["entity"] !== undefined && typeof r.value["count"] === "number" && !r.id.includes(RESULT));
  const later = (a: Rec, b: Rec): boolean => String(a.value["as_of"]) > String(b.value["as_of"]);
  return counted.filter((r) => !counted.some((o) => o.value["entity"] === r.value["entity"] && later(o, r)));
};
const aims = (p: Rec): readonly Entry[] => entries(p.value["benefits"]).filter((b) => b["metric"] !== undefined);
const countedAims = (p: Rec, f: Facts): readonly Entry[] => aims(p).filter((b) => lastCounts(b["metric"], f).length > 0);
/** Whether a change has run its course: it was completed or stopped, or it ran and no day it set itself is still to come. */
const over = (p: Rec, f: Facts): boolean => p.value["status"] === "completed" || p.value["status"] === "cancelled"
  || (p.value["status"] === "active" && ![p.value["ends"], ...aims(p).map((b) => b["due"])].some((d) => typeof d === "string" && d > f.today));
const touched = (p: Rec, f: Facts): readonly Rec[] => all(f, ProjectStakeholderRegister).filter((r) => r.value["project"] === p.id);
/** The changes there is something to report on: over, counted, and with somebody to tell. */
const changes = (f: Facts): readonly Rec[] => all(f, Project).filter((p) => over(p, f) && countedAims(p, f).length > 0 && touched(p, f).length > 0);
const lookedBack = (p: Rec, f: Facts): boolean => all(f, Postmortem).some((r) => r.id === `${LOOK_BACK}-${p.id}`);
const unreported = (f: Facts): readonly Rec[] => changes(f).filter((p) => !lookedBack(p, f));

const ran: Guard = { says: `${PROJECTS} holds a change that has run its course and says which measure it was to move`, reads: [PROJECTS], holds: (f) => all(f, Project).some((p) => over(p, f) && aims(p).length > 0) };
const counted: Guard = { says: `${READINGS} holds a count of the people who worked the new way, and not only a forecast`, reads: [READINGS, PROJECTS], holds: (f) => all(f, Project).some((p) => over(p, f) && countedAims(p, f).length > 0) };
const followed: Guard = { says: `${PROCESSES} holds the way of working people really followed`, reads: [PROCESSES], holds: (f) => all(f, Process).some((r) => r.value["status"] === "active" || r.value["status"] === "retired") };
const heard: Guard = { says: `${REGISTER} names somebody who gave time to this change or had to work differently because of it`, reads: [REGISTER, PROJECTS, READINGS], holds: (f) => all(f, Project).some((p) => over(p, f) && touched(p, f).length > 0) };

/** Whether another process in use names this one as the way it replaces, and somebody owns it. */
const replaced = (r: Rec, f: Facts): boolean => r.value["status"] === "active" && all(f, Process).some((n) => n.value["replaces"] === r.id && n.value["status"] === "active" && n.value["owner"] !== undefined);
const sum = (rs: readonly Rec[], field: string): number => rs.reduce((n, r) => n + Number(r.value[field]), 0);
const latest = (rs: readonly Rec[]): string => rs.map((r) => String(r.value["as_of"])).toSorted().at(-1) ?? "";
const results = (p: Rec, f: Facts) => countedAims(p, f).map((aim) => { const last = lastCounts(aim["metric"], f); return { aim, last, reached: sum(last, "value"), of: sum(last, "count"), as_of: latest(last) }; });
const hasStage = (r: Rec): boolean => entries(r.value["involvement"]).some((i) => i["stage"] === AFTER);
const FOUND = ["contributing_causes", "actions", "lessons"] as const;

export const report = activity({
  title: "Report on change",
  entry: both(ran, counted, followed, heard),
  exit: leftBehind("the change has an ending on record, with its cost, its result, what is still open, a first look back and who is to hear it", [
    { record: MetricReading, which: (r) => r.id.includes(RESULT), fields: ["id", "metric", "as_of", "value", "count", "source", "note"] },
    { record: Postmortem, which: (r) => r.id.startsWith(LOOK_BACK), fields: ["id", "title", "date", "trigger", "project", "summary", ...FOUND, "status"] },
    { record: Project, which: (r, f) => changes(f).some((p) => p.id === r.id), fields: ["closed_on", "cost_to_date", "issues"], wrong: (r, f) => (lookedBack(r, f) ? null : "nobody has looked back on it") },
    { record: Process, fields: ["status"], unless: "the old way is still followed" },
    { record: ProjectStakeholderRegister, which: hasStage, fields: ["involvement"], unless: "nobody new is to hear how it went" },
  ]),
  tasks: {
    "13.4.3.5.N1": task.person({
      title: "Say how the change ended", act: modify(Project, ["closed_on", "cost_to_date", "issues"]), reads: [Project, MetricReading, ProjectStakeholderRegister],
      asks: { id: "ending", text: "On which day did the change really end? What did it cost in all, counting what is still to be paid? What is still not right, who will deal with it and by when? Say no when it has not ended." },
      only: (r, f) => changes(f).some((p) => p.id === r.id) && ["closed_on", "cost_to_date", "issues"].some((k) => r.value[k] === undefined),
      fill: ["closed_on", "cost_to_date", "issues"], confirm: () => ({}),
      refuses: (r, f) => (String(r.value["closed_on"]) > f.today ? "the day it ended is still to come" : losesNone(r, "issues", ["id"])),
    }),
    "13.4.3.5.N2": task.worker.generate({
      title: "Set the result beside each aim", act: create(MetricReading), reads: [Project, MetricReading], mayRead: [ProjectStakeholderRegister, Postmortem], prompt: prompts.fellShort, fills: ["note"],
      each: (f) => unreported(f).flatMap((p) => results(p, f)).flatMap(({ aim, last, reached, of, as_of }) => {
        const id = `${String(aim["metric"])}${RESULT}${as_of}`;
        return all(f, MetricReading).some((r) => r.id === id) ? [] : [{
          about: id, inputs: { aim, reached, of, groups: show(last, "entity", "value", "count", "as_of") },
          fixed: { id, metric: aim["metric"], as_of, value: reached, count: of, source: "the readings taken while the change ran" },
        }];
      }),
    }),
    "13.4.3.5.N3": task.person({
      title: "Say whether the old way has stopped", act: modify(Process, ["status"]), reads: [Process],
      asks: { id: "oldWay", text: "Has everyone stopped working the old way, so that it can be retired? A yes retires it. Say no when somebody still works by it." },
      only: replaced, confirm: () => ({ status: "retired" }),
    }),
    "13.4.3.5.N4": leaving(task.worker.generate({
      title: "Start the look back", act: create(Postmortem, "id", { ids: [LOOK_BACK] }), reads: [Project, MetricReading], mayRead: [ProjectStakeholderRegister], prompt: prompts.lookBack, fills: ["title", "summary"],
      each: (f) => unreported(f).map((p) => ({
        about: `${LOOK_BACK}-${p.id}`,
        inputs: { change: show([p], "name", "purpose", "status", "benefits", "starts", "closed_on"), results: results(p, f).map(({ aim, reached, of, as_of, last }) => ({ aim: aim["what"], reached, of, as_of, groups: show(last, "entity", "value", "count") })) },
        fixed: { id: `${LOOK_BACK}-${p.id}`, date: f.today, trigger: "requested", project: p.id, status: "draft" },
      })),
    }), FOUND),
    "13.4.3.5.N5": task.person({
      title: "Say what the change taught", act: create(Postmortem, "id", { ids: [LOOK_BACK] }), reads: [Project, MetricReading],
      only: stillToSay([LOOK_BACK], FOUND), asks: { id: "taught", text: "What about the way you work helped or slowed this change? Name no one. What will you do because of that, who does it and by when? What would you tell someone about to make the next change?" },
      fill: FOUND, confirm: {},
    }),
    "13.4.3.5.N6": task.code.compute({
      title: "Put down who is to hear how it went", act: modify(ProjectStakeholderRegister, ["involvement"]), reads: [Project, ProjectStakeholderRegister, MetricReading],
      compute: (f) => changes(f).flatMap((p) => touched(p, f)).filter((r) => !hasStage(r)).map((r) => ({
        id: r.id, value: { ...r.value, involvement: [...entries(r.value["involvement"]), { stage: AFTER, level: r.value["engagement"] === "inform" ? "inform" : "consult" }] },
      })),
    }),
  },
});
