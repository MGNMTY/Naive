// 13.5.2.1 "Assess maturity of existing KM initiatives", as ./writes.ts says it: code reads a level for people, process and
// technology by one rule each, a worker writes what holds each back, and a person puts their name to the judgement.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Brief, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { WhereUsed } from "../../../../records/types/where-used.record.ts";
import { versionOf } from "../../../../store/records.ts";
import { all, leftBehind, stillToSay } from "../../activity-parts.ts";
import { approved, entries, figure, found, RAISE, show, some, standing, text, wayOf } from "../kept-knowledge.ts";

export const prompts = {
  whatHoldsItBack: {
    id: "whatHoldsItBack",
    text: "You are given one area of how a business keeps what it knows, the level it was read at, what each level takes and the records it was read from. In one sentence, name the first condition of the next level that does not hold, and say how many records miss it. When nothing is on record for the area, say that. When the area stands at the highest level the records can show, say so. Do not change the level.",
  },
  levelsJudged: {
    id: "levelsJudged",
    text: "You are given the level read for people, process and technology, and the records behind each. In answers, write one entry for each question that settles a level, such as whether every article has an owner, whether the way of keeping knowledge is in use and whether the copies of a fact are known. Give the answer with its count, and in shown_by the records that show it. In advice, say for each effort to keep knowledge that the records show whether to keep, change or stop it, with the reason. Use only what you are given, say plainly what the records do not show, and name no person as a cause.",
  },
  raiseLowest: {
    id: "raiseLowest",
    text: "You are given the area that stands lowest in how a business keeps what it knows, the level it is at, the level to reach, what each level takes and the records behind it. Write a small piece of work that raises this one area by one level. In name, say the area, the level it is at and the level to reach. In problem, state each condition of the next level that does not hold today and how many records miss it. In deliverables, list what must be in place for the next level, and nothing beyond it.",
  },
} as const;

const AREAS = ["people", "process", "technology"] as const;
type Area = (typeof AREAS)[number];
/** How an area stands: its level, the records it was read from, where they are kept, and what a worker is shown of them. */
type Standing = { readonly area: Area; readonly level: number; readonly count: number; readonly source: string; readonly inputs: readonly { readonly route: string; readonly version: string }[]; readonly records: unknown };
const inputsOf = (type: typeof KnowledgeArticle | typeof Process, rs: readonly Rec[]) => rs.map((r) => ({ route: `${placeOf(type)}/${r.id}`, version: versionOf(r.value) }));

const people = (f: Facts): Standing => {
  const rs = standing(f), use = approved(f);
  const kept = use.every((r) => text(r, "owner") !== "" && !(text(r, "review_due") !== "" && text(r, "review_due") < f.today));
  const level = !use.length ? 1 : !kept ? 2 : use.every((r) => figure(r, "reuse_count") !== null) ? 4 : 3;
  return { area: "people", level, count: rs.length, source: "the articles", inputs: inputsOf(KnowledgeArticle, rs), records: show(rs, "title", "status", "owner", "review_due", "reuse_count") };
};
const process = (f: Facts): Standing => {
  const way = wayOf(f), measures = way?.value["measures"] as { readonly runs?: number } | undefined;
  const level = !way ? 1 : way.value["status"] !== "active" ? 2 : (measures?.runs ?? 0) > 0 ? 4 : 3;
  return { area: "process", level, count: some(way).length, source: "the processes", inputs: inputsOf(Process, some(way)), records: show(some(way), "name", "status", "measures") };
};
const technology = (f: Facts): Standing => {
  const list = all(f, WhereUsed).filter((r) => entries(r, "facts").length > 0), facts = list.flatMap((r) => entries(r, "facts"));
  const byHand = facts.some((x) => (x["children"] as readonly { readonly status: string; readonly deliver: string }[]).some((c) => c.status === "live" && c.deliver === "person"));
  return {
    area: "technology", level: !facts.length ? 1 : byHand ? 3 : 4, count: facts.length, source: "the list of where facts are used",
    inputs: list.map((r) => ({ route: placeOf(WhereUsed), version: versionOf(r.value) })), records: { facts },
  };
};
const areas = (f: Facts): readonly Standing[] => [people(f), process(f), technology(f)];
/** The area that stands lowest. When two are as low, people come before process and process before technology. */
const lowest = (f: Facts): Standing => areas(f).reduce((a, b) => (b.level < a.level ? b : a));

/** The measure that says what each level of keeping knowledge takes: one read in levels, that speaks of knowledge. */
const levelsMeasure = (f: Facts): Rec | undefined => all(f, Metric).find((r) => r.value["status"] !== "retired" && r.value["unit"] === "level" && ["name", "entity", "attribute", "information_need"].some((k) => /knowledge/i.test(text(r, k))));
const wanted = (m: Rec | undefined): number | null => { const t = m?.value["target"] as { readonly value?: number } | undefined; return t?.value ?? null; };
const readingId = (m: Rec, area: Area, f: Facts): string => `${m.id}-${area}-${f.today}`;
const taken = (m: Rec) => ({ name: m.value["name"], levels: m.value["levels"], measurement_function: m.value["measurement_function"] });
/** How the three levels stand beside the one the business wants. It is unclear when no level was named. */
const judged = (levels: readonly number[], want: number | null): string => {
  if (want === null) return "unclear";
  const there = levels.filter((l) => l >= want).length;
  return there === levels.length ? "met" : there ? "partly-met" : "not-met";
};
const JUDGED = "knowledge-levels-";

const readings = (f: Facts): readonly Brief[] => {
  const m = levelsMeasure(f);
  return !m ? [] : areas(f).map((a) => {
    const id = readingId(m, a.area, f);
    return { about: id, inputs: { measure: taken(m), area: a.area, level: a.level, records: a.records }, fixed: { id, metric: m.id, as_of: f.today, entity: a.area, value: a.level, count: a.count, source: a.source, inputs: a.inputs } };
  });
};
const judgement = (f: Facts): readonly Brief[] => {
  const m = levelsMeasure(f);
  if (!m) return [];
  const id = `${JUDGED}${f.today}`, want = wanted(m), now = areas(f);
  return [{ about: id, inputs: { measure: taken(m), wanted_level: want, areas: now.map(({ area, level, records }) => ({ area, level, records })) }, fixed: {
    id, subject: "How well the business keeps and reuses what it knows", assessed_on: f.today,
    against: want === null ? `${text(m, "name")}, which names no level to reach` : `${text(m, "name")}: level ${want} in every area`,
    judgement: judged(now.map((a) => a.level), want), readings: AREAS.map((a) => readingId(m, a, f)),
  } }];
};
/** One piece of work when the lowest area is below the level the business wants and no open project raises this measure. */
const work = (f: Facts): readonly Brief[] => {
  const m = levelsMeasure(f), want = wanted(m), low = lowest(f);
  if (!m || want === null || low.level >= want) return [];
  if (all(f, Project).some((p) => !["completed", "cancelled"].includes(text(p, "status")) && entries(p, "benefits").some((b) => b["metric"] === m.id))) return [];
  const id = `${RAISE}${f.today}`, reach = low.level + 1;
  return [{ about: id, inputs: { measure: taken(m), area: low.area, level: low.level, level_to_reach: reach, records: low.records }, fixed: { id, benefits: [{ what: text(m, "name"), metric: m.id, target: reach, for: "business" }], status: "proposed" } }];
};

const READ = [KnowledgeArticle, Process, WhereUsed] as const;
const readingOf = (area: Area) => ({ record: MetricReading, which: (r: Rec, f: Facts) => { const m = levelsMeasure(f); return m !== undefined && r.id.startsWith(`${m.id}-${area}-`); }, fields: ["id", "metric", "as_of", "entity", "value", "count", "source", "inputs", "note"] });

export const a13_5_2_1 = activity({
  title: "Assess maturity of existing KM initiatives",
  entry: found(Metric, "the measure that says what each level of keeping knowledge takes", levelsMeasure),
  exit: leftBehind("people, process and technology each have a level, and a person put their name to the judgement", [
    readingOf("people"), readingOf("process"), readingOf("technology"),
    { record: PerformanceAssessment, which: (r) => r.id.startsWith(JUDGED), fields: ["id", "subject", "assessed_on", "assessed_by", "against", "judgement", "readings", "answers", "advice"] },
    { record: Project, which: (r) => r.id.startsWith(RAISE), fields: ["id", "name", "purpose", "problem", "sponsor", "deliverables", "benefits", "status"], unless: "the lowest area stands where the business wants it, or a project already raises it" },
  ], READ),
  tasks: {
    "13.5.2.1.N1": task.worker.generate({
      title: "Read the level of people, process and technology", act: create(MetricReading), reads: [Metric], mayRead: READ, prompt: prompts.whatHoldsItBack, fills: ["note"], each: readings,
    }),
    "13.5.2.1.N2": leaving(task.worker.generate({
      title: "Write what each level rests on and what to keep, change or stop", act: create(PerformanceAssessment, "id", { ids: [JUDGED] }), reads: [Metric], mayRead: READ,
      prompt: prompts.levelsJudged, fills: ["answers", "advice"], each: judgement,
    }), ["assessed_by"]),
    "13.5.2.1.N3": task.person({
      title: "Stand behind the judgement", act: create(PerformanceAssessment, "id", { ids: [JUDGED] }), reads: [Metric], mayRead: READ,
      only: stillToSay([JUDGED], ["assessed_by"]), asks: { id: "whoJudgesLevels", text: "This is how far along the business is at keeping what it knows. Is it right, and who stands behind this judgement?" }, fill: ["assessed_by"], confirm: {},
    }),
    "13.5.2.1.N4": leaving(task.worker.generate({
      title: "Propose the work that raises the lowest area", act: create(Project, "id", { ids: [RAISE] }), reads: [Metric], mayRead: [...READ, Project],
      prompt: prompts.raiseLowest, fills: ["name", "problem", "deliverables"], each: work,
    }), ["purpose", "sponsor"]),
    "13.5.2.1.N5": task.person({
      title: "Say what the work is worth and who answers for it", act: create(Project, "id", { ids: [RAISE] }), reads: [Metric], mayRead: [...READ, Project],
      only: stillToSay([RAISE], ["purpose", "sponsor"]), asks: { id: "raise", text: "What would be easier in your week if this area were one level better, and who answers for whether the work was worth doing? Say no when it is not worth doing now." }, fill: ["purpose", "sponsor"], confirm: {},
    }),
  },
});
