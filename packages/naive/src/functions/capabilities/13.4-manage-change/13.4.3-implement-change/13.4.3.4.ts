// 13.4.3.4: people are counted at the new way, what they said gets an answer, and dates that came are filled in (./writes.ts).

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { entries, losesNone, PROJECTS, underWay } from "./change.ts";

const METRICS = placeOf(Metric), REGISTER = placeOf(ProjectStakeholderRegister);
/** The agreed measures that count people one by one, which is how the use of a new way is measured. */
const counting = (f: Facts): readonly Rec[] => all(f, Metric).filter((r) => r.value["kind"] === "base" && r.value["unit"] === "people" && r.value["status"] !== "proposed" && r.value["status"] !== "retired");
const aimedAt = (p: Rec, m: Rec): boolean => entries(p.value["benefits"]).some((b) => b["metric"] === m.id);
/** The measures of one change: the ones it names among its aims, or else the ones no change names. */
const measuresOf = (p: Rec, f: Facts): readonly Rec[] => {
  const named = counting(f).filter((m) => aimedAt(p, m));
  return named.length ? named : counting(f).filter((m) => !all(f, Project).some((x) => aimedAt(x, m)));
};
const groups = (f: Facts): readonly Rec[] => all(f, ProjectStakeholderRegister).filter((r) => r.value["status"] !== "retired" && typeof r.value["headcount"] === "number" && underWay(f).some((p) => p.id === r.value["project"]));

/** The last count of a group on a measure. What was only hoped for is no count. */
const lastCount = (metric: unknown, group: unknown, f: Facts): Rec | undefined =>
  all(f, MetricReading).filter((r) => r.value["metric"] === metric && r.value["entity"] === group && (r.value["scenario"] ?? "actual") === "actual")
    .toSorted((a, b) => String(a.value["as_of"]).localeCompare(String(b.value["as_of"]))).at(-1);
/** How many days a count stands before the next is due. A measure that does not say is counted at every look. */
const DAYS: Readonly<Record<string, number>> = { daily: 1, weekly: 7, monthly: 30, quarterly: 91, yearly: 365 };
/** Each group with each measure it is due to be counted on today. */
const toCount = (f: Facts) => groups(f).flatMap((g) => underWay(f).filter((p) => p.id === g.value["project"]).flatMap((p) => measuresOf(p, f)).flatMap((m) => {
  const last = lastCount(m.id, g.id, f);
  return last === undefined || addDays(String(last.value["as_of"]), DAYS[String(m.value["frequency"])] ?? 1) <= f.today ? [{ m, g }] : [];
}));

const agreed: Guard = { says: `${METRICS} holds an agreed measure that counts the people who work the new way`, reads: [METRICS], holds: (f) => counting(f).length > 0 };
const grouped: Guard = { says: `${REGISTER} holds a group the change touches, still there, with how many people are in it`, reads: [REGISTER, PROJECTS], holds: (f) => groups(f).length > 0 };
const hasDates = (p: Rec): boolean => entries(p.value["milestones"]).length > 0;
const dated: Guard = { says: `${PROJECTS} holds a change under way that says what should be done by when`, reads: [PROJECTS], holds: (f) => underWay(f).some(hasDates) };
const countDue: Guard = { says: "a group is due to be counted again, as often as its measure says", reads: [METRICS, REGISTER, PROJECTS, placeOf(MetricReading)], holds: (f) => toCount(f).length > 0 };

/** The dates of a change that have come, with nothing that says on which day they were met. */
const cameUnmet = (r: Rec, f: Facts) => entries(r.value["milestones"]).filter((m) => String(m["due"]) <= f.today && m["met"] === undefined);
/** A milestone as it was planned, without the day it was met. */
const planned = (v: unknown) => JSON.stringify(entries(v).map((m) => [m["id"], m["name"], m["due"]]));

export const monitor = activity({
  title: "Monitor change",
  entry: both(agreed, grouped, dated, countDue),
  exit: leftBehind("a dated figure says how many people in each group work the new way", [
    // A reading that closes a change stands for every group together, so it is not one of these.
    { record: MetricReading, which: (r, f) => (r.value["as_of"] === f.today || r.value["as_of"] === undefined) && !r.id.includes("-result-") && (r.value["metric"] === undefined || counting(f).some((m) => m.id === r.value["metric"])), fields: ["id", "metric", "as_of", "entity", "value", "count", "source"] },
    { record: ProjectStakeholderRegister, fields: ["id"], wrong: (r, f) => (toCount(f).some((x) => x.g.id === r.id) ? "nobody has been counted there yet" : null) },
    { record: ProjectStakeholderRegister, which: (r) => r.value["feedback"] !== undefined, fields: ["feedback"], unless: "no group has said anything" },
    { record: Project, which: (r, f) => underWay(f).some((p) => p.id === r.id) && (r.value["milestones"] !== undefined || !underWay(f).some(hasDates)), fields: ["milestones"], unless: "no change is under way" },
  ]),
  tasks: {
    "13.4.3.4.N1": leaving(task.code.compute({
      title: "Prepare the count of each group", act: create(MetricReading), reads: [Metric, ProjectStakeholderRegister, Project], mayRead: [MetricReading],
      compute: (f) => toCount(f).map(({ m, g }) => { const id = `${m.id}-${g.id}-${f.today}`; return { id, value: { id, metric: m.id, as_of: f.today, entity: g.id, count: g.value["headcount"] } }; }),
    }), ["value", "source"]),
    "13.4.3.4.N2": task.person({
      title: "Say how many people work the new way", act: create(MetricReading), reads: [Metric, ProjectStakeholderRegister, Project], mayRead: [MetricReading],
      asks: { id: "adoption", text: "How many people in each of these groups did the work the new way since the last look, seen and not guessed? How do you know: did you watch, look at the work, or ask them? Ask a group whose number stands still or falls why, before the others." },
      only: (r, f) => r.value["value"] === undefined && toCount(f).some(({ m, g }) => r.id === `${m.id}-${g.id}-${f.today}`), fill: ["value", "source"], confirm: {},
      shows: (r, f) => {
        const last = lastCount(r.value["metric"], r.value["entity"], f);
        return last ? `${String(last.value["value"])} of ${String(last.value["count"])} on ${String(last.value["as_of"])}` : "nobody has been counted here before";
      },
      refuses: (r) => (Number(r.value["value"]) > Number(r.value["count"]) ? `there are ${String(r.value["count"])} people in this group, so no more than that can work the new way` : null),
    }),
    "13.4.3.4.N3": task.person({
      title: "Say what each group said and what was done about it", act: modify(ProjectStakeholderRegister, ["feedback"]), reads: [ProjectStakeholderRegister, Project],
      asks: { id: "feedback", text: "Has this group said something about the change since the last look? What was it, on what day, and what did you do about it? Say no when they said nothing." },
      only: (r, f) => groups(f).some((g) => g.id === r.id), fill: ["feedback"], confirm: () => ({}), refuses: (r) => losesNone(r, "feedback", ["on", "said"]),
    }),
    "13.4.3.4.N4": task.person({
      title: "Say which dates the change has met", act: modify(Project, ["milestones"]), reads: [Project],
      asks: { id: "datesMet", text: "These dates of the change have come. Which has it reached, and on what day? Fill in only the day each was met. Leave one that was missed as it is." },
      only: (r, f) => underWay(f).some((p) => p.id === r.id) && cameUnmet(r, f).length > 0, fill: ["milestones"], confirm: () => ({}),
      shows: (r, f) => cameUnmet(r, f).map((m) => `${String(m["name"])}, due ${String(m["due"])}`).join("; "),
      refuses: (r) => (planned(r.value["milestones"]) === planned(r.asked?.["milestones"]) ? null : "only the day a date was met is filled in here. What was planned stays as it is, so that a date that was missed can still be seen"),
    }),
  },
});
