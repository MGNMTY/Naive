// How the processes of 13.5 that assess, renew and sustain the way of keeping knowledge find it among a business's records:
// the one process, the one measure of whether answers are used, its last reading, and the decisions and work around them.
// 13.5.1 makes these records under fixed ids and names, so each is found by its id, or by its name when somebody gave it another id.

import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Guard, ProgramTrigger, Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { all } from "../activity-parts.ts";

/** The process for keeping an answer and using it again, and the measure of whether answers are used. 13.5.1.5 makes both. */
export const WAY = { id: "answers-caught-and-reused", name: "Catch an answer and use it again" } as const;
export const USED = { id: "answers-used-again", name: "Answers used again" } as const;
/** The work that brings the way in, which 13.5.1.6 proposes, and how the ids of the work 13.5.2.1 proposes begin. */
const BROUGHT_IN = { id: "keep-what-we-know", name: "Bring in one way of keeping what we know" } as const;
export const RAISE = "raise-how-we-keep-knowledge-";
/** The decision of 13.5.1.1 on how knowledge is looked after, and the one of 13.5.3.1 on a new way of keeping it. */
export const GOVERNED = { id: "how-knowledge-is-governed", question: "How do we look after what we know?" } as const;
export const NEW_WAY = { id: "new-way-of-keeping-knowledge", question: "Which new way of keeping what we know do we take up?" } as const;
/** The answer to that decision that changes nothing. */
export const STAY = "Stay as we are";
/** How the ids of 13.5.2.2's judgements of the way begin, which 13.5.4.1 reads. */
export const WAY_JUDGED = "way-of-keeping-knowledge-";

/** The words of a field, or none. Pure. */
export const text = (r: Rec | undefined, field: string): string => { const v = r?.value[field]; return typeof v === "string" ? v : ""; };
/** The figure of a field, or null. Pure. */
export const figure = (r: Rec | undefined, field: string): number | null => { const v = r?.value[field]; return typeof v === "number" ? v : null; };
/** The entries of a field that holds a list of them. Pure. */
export const entries = (r: Rec | undefined, field: string): readonly Readonly<Record<string, unknown>>[] => { const v = r?.value[field]; return Array.isArray(v) ? v as readonly Readonly<Record<string, unknown>>[] : []; };
/** Each record with its id and only these fields, as a worker is shown it. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** The record a rule finds, as a list of one or none. Pure. */
export const some = (r: Rec | undefined): readonly Rec[] => (r ? [r] : []);
const live = (f: Facts, type: RecordHandle, ...ended: readonly string[]): readonly Rec[] => all(f, type).filter((r) => !ended.includes(text(r, "status")));
const named = (rs: readonly Rec[], x: { readonly id: string; readonly name: string }): Rec | undefined => rs.find((r) => r.id === x.id) ?? rs.find((r) => r.value["name"] === x.name);
/** The last record by the day in a field. Pure. */
export const last = (rs: readonly Rec[], day: string): Rec | undefined => rs.toSorted((a, b) => text(a, day).localeCompare(text(b, day)) || a.id.localeCompare(b.id)).at(-1);

/** The process for keeping knowledge, unless it is retired. Pure. */
export const wayOf = (f: Facts): Rec | undefined => named(live(f, Process, "retired"), WAY);
/** The measure of whether answers are used, unless it is retired. Pure. */
export const usedMeasure = (f: Facts): Rec | undefined => named(live(f, Metric, "retired"), USED);
/** The last count of a measure. A forecast is no count. Pure. */
export const lastReading = (f: Facts, metric: string): Rec | undefined => last(all(f, MetricReading).filter((r) => r.value["metric"] === metric && (r.value["scenario"] ?? "actual") === "actual"), "as_of");
/** Whether a figure rests on more than one case. One that does not say how many is taken as it is. Pure. */
export const restsOnEnough = (r: Rec | undefined): boolean => r !== undefined && (figure(r, "count") ?? 2) > 1;
/** The approved articles. Pure. */
export const approved = (f: Facts): readonly Rec[] => all(f, KnowledgeArticle).filter((r) => r.value["status"] === "approved");
/** The articles that are neither retired nor replaced. Pure. */
export const standing = (f: Facts): readonly Rec[] => live(f, KnowledgeArticle, "retired", "superseded");
/** The decided decision on a question, or none while it is open, put off or withdrawn. Pure. */
export const decided = (f: Facts, on: { readonly id: string; readonly question: string }): Rec | undefined => {
  const rs = all(f, DecisionRecord).filter((r) => r.value["status"] === "decided");
  return rs.find((r) => r.id === on.id) ?? rs.find((r) => r.value["question"] === on.question);
};
/** The new way that was chosen, or none when the choice was to stay as things are. Pure. */
export const newWay = (f: Facts): Rec | undefined => { const d = decided(f, NEW_WAY); return d && d.value["answer"] !== STAY ? d : undefined; };
const OVER = ["completed", "cancelled"] as const;
/** The one project that brings the way in, while it is not over. Pure. */
export const bringsIn = (f: Facts): Rec | undefined => named(live(f, Project, ...OVER), BROUGHT_IN);
/** Things put together by the word a rule gives each, in the order they came. Pure. */
export const grouped = <T>(xs: readonly T[], word: (_x: T) => string): ReadonlyMap<string, readonly T[]> => {
  const groups = new Map<string, readonly T[]>();
  for (const x of xs) groups.set(word(x), [...(groups.get(word(x)) ?? []), x]);
  return groups;
};
/** The project that carries work on how knowledge is kept: the one that brings the way in, or else the last one proposed to raise it. Pure. */
export const carries = (f: Facts): Rec | undefined => bringsIn(f) ?? live(f, Project, ...OVER).filter((r) => r.id.startsWith(RAISE)).toSorted((a, b) => a.id.localeCompare(b.id)).at(-1);

/** A guard that holds once a rule finds what it looks for among the records of a type. */
export const found = (type: RecordHandle, says: string, find: (_f: Facts) => unknown): Guard => ({ says: `${placeOf(type)} holds ${says}`, reads: [placeOf(type)], holds: (f) => find(f) !== undefined });
export const wayInUse = found(Process, "the process for keeping knowledge, in use", (f) => (wayOf(f)?.value["status"] === "active" ? true : undefined));
export const usedIsMeasured = found(Metric, "the measure of whether answers are used", usedMeasure);
export const newWayChosen = found(DecisionRecord, "a decided new way of keeping knowledge", newWay);

/** A trigger that listens only to the records whose field holds one of these values, so another function's records of the type start nothing. */
export const only = (t: ProgramTrigger, field: string, ...values: readonly [string, ...string[]]): ProgramTrigger => (t.kind === "record-state" ? { ...t, where: { [field]: values } } : t);
