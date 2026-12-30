// 13.5.2.2 "Evaluate existing KM approaches", as ./writes.ts says it: our figure is set beside a published one when a person
// knows of one, a person judges the way of keeping knowledge, and each weakness and its repair are asked for.

import { create } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { found, lastReading, restsOnEnough, show, standing, text, usedIsMeasured, usedMeasure, wayInUse, wayOf, WAY_JUDGED } from "../kept-knowledge.ts";

export const prompts = {
  besideOthers: {
    id: "besideOthers",
    text: "A figure of this business is about to be set beside one that similar businesses have published. In comparability_note, say in two sentences at most what our figure counts, how many cases it rests on and the day it was read, so a reader can see where the two figures may differ. Use only the measure and the reading you are given. Say nothing about the other businesses, because you have not seen their figure.",
  },
  wayJudged: {
    id: "wayJudged",
    text: "You are given the steps a business follows to keep what it knows, how the runs of them went and how much the kept answers are used. In summary, say in three sentences at most how well this way does: what works, and where it falls short of its own steps, with the figures you are given. When a figure is missing, say so. Give no overall verdict, because a person gives it.",
  },
  weaknesses: {
    id: "weaknesses",
    text: "Say which weaknesses in how knowledge is kept must be put on file. For each, say what is so, what the steps say should be so, why it happens as far as the records show it, and what it leads to. Judge the business on its own records alone. Say how many articles are past the day they must be read again. When no article is on file, say that first. Name what is paid each month only for a payment whose purpose is keeping knowledge, say when one was cancelled, and when there is none say that no money is spent on it and that nobody counts the hours.",
  },
  repairs: {
    id: "repairs",
    text: "Some runs of these steps did not come out right the first time. Say what will put that right: each step to take, the one role that takes it and the day it should be done, and who looks at the result. Name only roles you are given. The owner of the process acts when no other role fits.",
  },
} as const;

/** The last count of whether answers are used. */
const ours = (f: Facts): Rec | undefined => { const m = usedMeasure(f); return m && lastReading(f, m.id); };
const counted = found(MetricReading, "a figure of how many answers are used, resting on more than one article", (f) => { const r = ours(f); return restsOnEnough(r) ? r : undefined; });
/** What this function pays for. The worker is told to use only a payment for keeping knowledge. */
const paid = (f: Facts): readonly Rec[] => all(f, SpendRegister).filter((r) => r.value["function"] === "capabilities");
const targetOf = (m: Rec) => m.value["target"] as { readonly value: number; readonly direction: string } | undefined;
const against = (way: Rec, m: Rec): string => {
  const t = targetOf(m), steps = `The steps of ${text(way, "name")}, each run right the first time`;
  return t ? `${steps}, and ${text(m, "name")} at ${t.value} ${text(m, "unit")} or ${t.direction === "down" ? "less" : "more"}` : steps;
};
const BESIDE = "kept-knowledge-beside-others-", WEAK = "how-knowledge-is-kept", NOT_RIGHT = "knowledge-steps-not-right-first-time";

export const a13_5_2_2 = activity({
  title: "Evaluate existing KM approaches",
  entry: both(wayInUse, usedIsMeasured, counted),
  exit: leftBehind("a person judged the way knowledge is kept, and its weaknesses are asked to be put on file", [
    { record: PerformanceAssessment, which: (r) => r.id.startsWith(WAY_JUDGED), fields: ["id", "subject", "record", "assessed_on", "assessed_by", "against", "judgement", "summary", "readings"] },
    { record: BenchmarkComparison, which: (r) => r.id.startsWith(BESIDE), fields: ["id", "metric", "as_of", "our_value", "unit", "peer_group", "median", "source", "comparable", "comparability_note"], unless: "nobody knows of a published figure" },
    { record: Request, which: requestsFor(AuditFinding, WEAK), fields: RAISED },
    { record: Request, which: requestsFor(CorrectiveAction, NOT_RIGHT), fields: RAISED, unless: "every run came out right the first time" },
  ], [KnowledgeArticle, SpendRegister]),
  tasks: {
    "13.5.2.2.N1": leaving(task.worker.generate({
      title: "Say what our own figure counts", act: create(BenchmarkComparison, "id", { ids: [BESIDE] }), reads: [Metric, MetricReading], prompt: prompts.besideOthers, fills: ["comparability_note"],
      each: (f) => {
        const m = usedMeasure(f), r = ours(f);
        if (!m || !r) return [];
        const id = `${BESIDE}${m.id}-${f.today}`;
        return [{ about: id, inputs: { measure: show([m], "name", "measurement_function", "unit"), reading: show([r], "value", "count", "as_of") }, fixed: { id, metric: m.id, as_of: f.today, our_value: r.value["value"], unit: m.value["unit"] } }];
      },
    }), ["peer_group", "median", "source", "comparable"]),
    "13.5.2.2.N2": task.person({
      title: "Give a published figure to compare with", act: create(BenchmarkComparison, "id", { ids: [BESIDE] }), reads: [Metric, MetricReading],
      only: stillToSay([BESIDE], ["peer_group", "median", "source", "comparable"]), asks: { id: "published", text: "Do you know of a figure for the same thing that businesses like yours have published? Say which businesses they are, how large and where, what the one in the middle reads, where it was published, and whether they counted the same thing over about the same time. Say no when you know of none." },
      fill: ["peer_group", "median", "source", "comparable"], confirm: {},
    }),
    "13.5.2.2.N3": leaving(task.worker.generate({
      title: "Say how the way of keeping knowledge does", act: create(PerformanceAssessment, "id", { ids: [WAY_JUDGED] }), reads: [Process, Metric, MetricReading], prompt: prompts.wayJudged, fills: ["summary"],
      each: (f) => {
        const way = wayOf(f), m = usedMeasure(f), r = ours(f);
        if (!way || !m || !r) return [];
        const id = `${WAY_JUDGED}${f.today}`;
        return [{ about: id, inputs: { process: show([way], "name", "steps", "measures"), measure: show([m], "name", "unit", "measurement_function", "target"), reading: show([r], "value", "count", "as_of") }, fixed: {
          id, subject: "The way the business keeps and reuses what it knows", record: `${Process.id}/${way.id}`, assessed_on: f.today, against: against(way, m), readings: [r.id],
        } }];
      },
    }), ["judgement", "assessed_by"]),
    "13.5.2.2.N4": task.person({
      title: "Judge the way of keeping knowledge", act: create(PerformanceAssessment, "id", { ids: [WAY_JUDGED] }), reads: [Process, Metric, MetricReading],
      only: stillToSay([WAY_JUDGED], ["judgement", "assessed_by"]), asks: { id: "judgeTheWay", text: "Does this way of keeping knowledge do what it is held against: met, partly met, not met, or not clear yet? And who gives this judgement?" }, fill: ["judgement", "assessed_by"], confirm: {},
    }),
    "13.5.2.2.N5": request({
      title: "Ask for the weaknesses to be put on file", from: "13.5.2.2", wants: AuditFinding, subject: WEAK, reads: [Process, Metric, MetricReading], mayRead: [KnowledgeArticle, SpendRegister], prompt: prompts.weaknesses,
      due: (f) => {
        const way = wayOf(f), r = ours(f), written = standing(f), costs = paid(f);
        if (!way || !r) return [];
        return [{
          inputs: { today: f.today, process: show([way], "name", "steps", "measures"), reading: show([r], "metric", "value", "count", "as_of"), articles: show(written, "title", "status", "review_due"), payments: show(costs, "purpose", "amount", "currency", "cadence", "status") },
          basis: [...basisOf(Process, [way]), ...basisOf(KnowledgeArticle, written), ...basisOf(MetricReading, [r]), ...basisOf(SpendRegister, costs)],
        }];
      },
    }),
    "13.5.2.2.N6": request({
      title: "Ask for what is not right the first time to be put right", from: "13.5.2.2", wants: CorrectiveAction, subject: NOT_RIGHT, reads: [Process], prompt: prompts.repairs,
      due: (f) => {
        const way = wayOf(f), measures = way?.value["measures"] as { readonly first_pass_yield?: number | null } | undefined;
        return way && (measures?.first_pass_yield ?? 1) < 1 ? [{ inputs: { today: f.today, process: show([way], "name", "owner", "steps", "measures") }, basis: basisOf(Process, [way]) }] : [];
      },
    }),
  },
});
