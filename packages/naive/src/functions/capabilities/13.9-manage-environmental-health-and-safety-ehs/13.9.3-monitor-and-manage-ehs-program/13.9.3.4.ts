// 13.9.3.4 "Implement pollution prevention program": how much waste there is, how it is cut at the source, and the work that does it.
// It does what ./writes.ts says of it.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { WasteManifest } from "../../../../records/types/waste-manifest.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { duties, lastYear, PORTFOLIO, show } from "../ehs-parts.ts";

/** The prompts this activity sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  atTheSource: {
    id: "atTheSource",
    text: "List the ways this business could make less waste and pollution in the first place, such as a safer material, a smaller order or a changed step. Put these before any way to treat waste afterwards. Start with the harmful materials it still keeps. When it keeps none, draw the ways from the kinds of waste in the figures you are given, and say in the case for one of them that no harmful material is on record, or that the business no longer keeps one. Give at least two ways. Give each a short id in lower case with hyphens, a label of a few words and the case for it in one sentence, and say that an agent proposed it. Do not say which is best, because a person chooses.",
  },
  whyLessWaste: {
    id: "whyLessWaste",
    text: "Say in one or two plain sentences why the business does this work to make less waste: what it no longer has to store, handle or pay for, and the duty it meets when a duty on record that applies is about waste or pollution. When no duty is on record at all, say that none on waste is on record. When the ones there are do not apply, do not name them. Rest it on the way that was chosen and on the harmful materials still kept.",
  },
} as const;

const METRICS = placeOf(Metric);
/** The measures of the largest effect of one product, which 13.9.1.1 reads for that product alone. */
const OF_ONE_PRODUCT = "largest-effect-of-";
/** The measure waste is counted in: one in use whose attribute speaks of waste. What work saves in money is not one, and neither is the largest effect of one product. */
const wasteMeasure = (f: Facts): Rec | undefined => all(f, Metric).find((r) => r.value["status"] !== "retired" && !r.id.startsWith(OF_ONE_PRODUCT) && /\bwaste\b/i.test(String(r.value["attribute"])));
const measured: Guard = { says: `${METRICS} holds a measure of waste that is in use`, reads: [METRICS], holds: (f) => wasteMeasure(f) !== undefined };
const readingOf = (f: Facts): string | null => { const m = wasteMeasure(f); return m ? `${m.id}-${lastYear(f).last}` : null; };

type Line = { readonly quantity?: { readonly amount?: number; readonly unit?: string } };
/** To three places, so that adding up leaves no stray digits. */
const tidy = (n: number): number => Math.round(n * 1000) / 1000;
/** What left as hazardous waste last year, added up for each unit, in words. A cancelled shipment never left. */
const shippedNote = (f: Facts): string => {
  const { first, last } = lastYear(f), sums = new Map<string, number>();
  const left = all(f, WasteManifest).filter((r) => r.value["status"] !== "void" && typeof r.value["shipped"] === "string" && r.value["shipped"] >= first && r.value["shipped"] <= last);
  for (const { quantity } of left.flatMap((r) => (Array.isArray(r.value["wastes"]) ? r.value["wastes"] as readonly Line[] : []))) if (quantity?.unit !== undefined) sums.set(quantity.unit, (sums.get(quantity.unit) ?? 0) + (quantity.amount ?? 0));
  if (!left.length) return "No shipment is on record for the same year.";
  return sums.size ? `${[...sums].map(([unit, n]) => `${tidy(n)} ${unit}`).join(" and ")} is on record as shipped in the same year.` : "A shipment is on record for the same year, with no amount.";
};
type Kind = { readonly value?: unknown; readonly unit?: unknown };
const kinds = (r: Rec): readonly Kind[] => (Array.isArray(r.value["components"]) ? r.value["components"] as readonly Kind[] : []);

const LESS = "how-we-make-less-waste", WORK = "make-less-waste";

export const makesLessWaste = activity({
  title: "Implement pollution prevention program",
  entry: measured,
  exit: leftBehind("one reading says how much waste there was, and a person decided how it is cut at the source", [
    { record: MetricReading, which: (r, f) => r.id === readingOf(f), fields: ["id", "metric", "components", "value", "unit", "period_start", "as_of", "source", "note"] },
    { record: DecisionRecord, which: (r) => r.id === LESS, fields: ["id", "question", "candidates", "answer", "reasons", "outcomes", "decided_by", "decided_at", "status"] },
    { record: Project, which: (r) => r.id === WORK, fields: ["id", "name", "purpose", "sponsor", "decision", "starts", "ends", "benefits", "portfolio", "status"], unless: "the way chosen is a change made the same day" },
  ], [HazardousSubstance, WasteManifest, Obligation]),
  tasks: {
    "13.9.3.4.N1": leaving(task.code.compute({
      title: "Open the reading for last year", act: create(MetricReading), reads: [Metric], mayRead: [WasteManifest],
      compute: (f) => {
        const m = wasteMeasure(f), id = readingOf(f), { first, last } = lastYear(f);
        return m && id !== null ? [{ id, value: { id, metric: m.id, unit: m.value["unit"], period_start: first, as_of: last, note: shippedNote(f) } }] : [];
      },
    }), ["components", "source", "value"]),
    "13.9.3.4.N2": task.person({
      title: "Say how much of each kind there was", act: create(MetricReading), reads: [Metric], mayRead: [WasteManifest],
      asks: { id: "waste", text: "What do you throw away, pour away, burn or use a lot of? Name each kind and say how much of it came in or went out last year, all in the unit shown. The bills or the collector's notes show it. Which bills or notes is that from?" },
      only: (r, f) => r.id === readingOf(f), shows: (r) => `the unit is ${String(r.value["unit"])}. ${String(r.value["note"])}`,
      refuses: (r) => (!kinds(r).length ? "name at least one kind" : kinds(r).some((k) => k.unit !== undefined && k.unit !== r.value["unit"]) ? `each amount has to be in ${String(r.value["unit"])}, so that they can be added up` : null),
      fill: ["components", "source"], mayFill: ["value"], confirm: (r) => ({ value: tidy(kinds(r).reduce((sum, k) => sum + Number(k.value), 0)) }),
    }),
    "13.9.3.4.N3": leaving(task.worker.generate({
      title: "List the ways to make less waste", act: create(DecisionRecord, "id", { ids: [LESS] }), reads: [Metric], mayRead: [MetricReading, HazardousSubstance, Obligation], prompt: prompts.atTheSource, fills: ["candidates"],
      each: (f) => [{
        about: LESS,
        inputs: { figures: show(all(f, MetricReading).filter((r) => r.id === readingOf(f)), "components", "value", "unit"), materials: show(all(f, HazardousSubstance), "name", "hazard_classes", "quantity", "status"), duties: show(duties(f), "title", "basis", "status") },
        fixed: { id: LESS, question: "What will we change so that less waste and pollution is made in the first place?", status: "open" },
      }],
    }), ["answer", "reasons", "outcomes", "decided_by"]),
    "13.9.3.4.N4": task.person({
      title: "Choose how to make less waste", act: create(DecisionRecord, "id", { ids: [LESS] }), reads: [Metric], mayRead: [MetricReading, HazardousSubstance, Obligation],
      asks: { id: "way", text: "Which of these will you do? Answer with its short id. Why this one and not the others, how much less do you expect from it and by when, and who made this decision?" },
      only: (r) => r.id === LESS && r.value["status"] !== "decided",
      refuses: (r) => (Array.isArray(r.value["candidates"]) && (r.value["candidates"] as readonly { readonly id?: unknown }[]).some((c) => c.id === r.value["answer"]) ? null : "the answer has to be the short id of one of the ways listed"),
      fill: ["answer", "reasons", "outcomes", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.9.3.4.N5": leaving(task.worker.generate({
      title: "Say why the work is done", act: create(Project, "id", { ids: [WORK] }), reads: [DecisionRecord], mayRead: [HazardousSubstance, Obligation], prompt: prompts.whyLessWaste, fills: ["purpose"],
      each: (f) => all(f, DecisionRecord).filter((r) => r.id === LESS && r.value["status"] === "decided").map((chosen) => ({
        about: WORK, inputs: { chosen: show([chosen], "candidates", "answer", "outcomes"), materials: show(all(f, HazardousSubstance), "name", "status"), duties: show(duties(f), "title", "basis", "status") },
        fixed: { id: WORK, name: "Make less waste", decision: LESS, portfolio: PORTFOLIO, status: "proposed" },
      })),
    }), ["sponsor", "starts", "ends", "benefits"]),
    "13.9.3.4.N6": task.person({
      title: "Say who stands behind the work, its days and its targets", act: create(Project, "id", { ids: [WORK] }), reads: [DecisionRecord], mayRead: [HazardousSubstance, Obligation, Metric],
      asks: { id: "work", text: "Does the way you chose take more than a change made today? If not, say no. If it does, who stands behind this work and answers for what it brings, when does it start and when must it be done, and by how much do you want to cut each kind of waste, by what day?" },
      shows: (_r, f) => { const m = wasteMeasure(f); return m ? `the measure to name for each cut is ${m.id}, in ${String(m.value["unit"])}` : "no measure of waste is in use"; },
      only: (r) => r.id === WORK, fill: ["sponsor", "starts", "ends", "benefits"], confirm: {},
    }),
  },
});
