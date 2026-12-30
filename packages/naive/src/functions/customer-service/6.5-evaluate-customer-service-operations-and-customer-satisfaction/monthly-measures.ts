// What the activities of 6.5 share. Most of them take one figure for the last full month and then ask for something when
// the figure is past its line. A reading is appended and never edited, so a corrected figure is a new reading with the
// next number in its id, and the newest number is the figure that counts.

import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import { has, type Check, type Facts, type Guard, type Rec } from "../../../engine/program/program.ts";
import { metricState } from "../../../engine/kinds/metric-state.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { held, record, standing, type Due } from "../activity-tasks.ts";

export type Month = { readonly name: string; readonly start: string; readonly end: string };
/** The month that ended before this day. */
export const lastFullMonth = (today: string): Month => {
  const last = new Date(`${today.slice(0, 7)}-01T00:00:00Z`);
  last.setUTCDate(0);
  const end = last.toISOString().slice(0, 10), name = end.slice(0, 7);
  return { name, start: `${name}-01`, end };
};
export const within = (at: string | null | undefined, { start, end }: Pick<Month, "start" | "end">): boolean => at !== null && at !== undefined && at.slice(0, 10) >= start && at.slice(0, 10) <= end;

const sum = (all: readonly number[]): number => all.reduce((a, b) => a + b, 0);
const mean = (all: readonly number[]): number => sum(all) / all.length;
export const twoDecimals = (n: number): number => Math.round(n * 100) / 100;
/** The records under what `key` says of each, in the order of the keys. A record it says nothing of is left out. */
export const grouped = <T>(all: readonly T[], key: (_x: T) => string | undefined): readonly (readonly [string, readonly T[]])[] => {
  const by = new Map<string, readonly T[]>();
  for (const x of all) { const k = key(x); if (k !== undefined) by.set(k, [...by.get(k) ?? [], x]); }
  return [...by].toSorted(([a], [b]) => (a < b ? -1 : 1));
};

/** The measure while it is in use. A retired one gets no reading. */
export const measureOf = (f: Facts, id: string) => held(f, Metric).find((m) => m.id === id && m.status !== "retired");
/** The line a figure is past, by the rule that reads every metric's bands, or undefined while it is not or no line is set. */
export const linePassed = (f: Facts, id: string, value: number): number | undefined => {
  const m = measureOf(f, id), line = m?.bands?.breach;
  if (line === undefined) return undefined;
  const definition = { status: "active", version: "", bands: { breach: line }, ...(m?.target ? { direction: m.target.direction, target: m.target.value } : {}) };
  return metricState({ definition, readings: [{ as_of: "", value, definition_version: "", inputs: [] }], sources: new Map() }).s === "breach" ? line : undefined;
};

export type Reading = MetricReading & { readonly id: string };
const stemOf = (metric: string, month: string, entity?: string): string => `${[metric, month, ...(entity === undefined ? [] : [entity])].join("-")}-`;
/** Which correction of its month's figure a reading is. One that something else wrote comes before all of ours. */
const numberOf = (r: Reading): number => {
  const stem = stemOf(r.metric, r.as_of.slice(0, 7), r.entity), n = r.id.startsWith(stem) ? Number(r.id.slice(stem.length)) : 0;
  return Number.isInteger(n) ? n : 0;
};
const whose = (r: { readonly entity?: string }): string => r.entity ?? "";
/** What was read of a measure, oldest first, each day and part once as last corrected. A budget or a forecast was not measured. */
export const readingsThatCount = (f: Facts, metric: string): readonly Reading[] => {
  const mine = held(f, MetricReading).filter((r) => r.metric === metric && (r.scenario ?? "actual") === "actual");
  return [...new Map(mine.toSorted((a, b) => (a.as_of === b.as_of ? numberOf(a) - numberOf(b) : a.as_of < b.as_of ? -1 : 1)).map((r) => [`${r.as_of} ${whose(r)}`, r])).values()];
};
/** The newest of them for each part the measure covers. */
export const newestReadings = (f: Facts, metric: string): readonly Reading[] => [...new Map(readingsThatCount(f, metric).map((r) => [whose(r), r])).values()];

export type Figure = { readonly entity?: string; readonly value: number; readonly count: number };
/** A figure with the reading that keeps it. `asRead` is false when the reading keeps more than can be counted now. */
export type Taken = { readonly figure: Figure; readonly reading: Rec; readonly asRead: boolean };
type Counting = {
  /** How many records a figure rests on, its count when left out. */
  readonly restsOn?: (_x: Pick<Figure, "value"> & { readonly count?: number }) => number;
  /** The figure is taken once and not every month, so the last reading of any month is the one it is held to. */
  readonly once?: true;
};
/**
 * The readings of the last full month's figures. A figure that is as it was read keeps its reading, and a corrected one
 * gets a new reading. When the figures rest on fewer records than were read, some record was taken back: what was read then
 * stands (Torian, 2026-12-26), and the next month is worked out without it.
 */
export const taken = (f: Facts, metric: string, figures: readonly Figure[], { restsOn = (x) => x.count ?? 0, once }: Counting = {}): readonly Taken[] => {
  if (!measureOf(f, metric)) return [];
  const { name, start, end } = lastFullMonth(f.today);
  const were = new Map((once ? newestReadings(f, metric) : readingsThatCount(f, metric).filter((r) => r.as_of === end)).map((r) => [whose(r), r]));
  const fewer = sum(figures.map(restsOn)) < sum(figures.flatMap((x) => were.get(whose(x)) ?? []).map(restsOn));
  return figures.map((figure) => {
    const was = were.get(whose(figure)), asRead = was?.value === figure.value && was.count === figure.count;
    if (was && (asRead || (fewer && restsOn(figure) < restsOn(was)))) return { figure, reading: record(was), asRead };
    const n = was?.as_of === end ? numberOf(was) + 1 : 1;
    return { figure, reading: record({ id: `${stemOf(metric, name, figure.entity)}${n}`, metric, ...figure, period_start: start, as_of: end }), asRead: true };
  });
};

/** The answers of the last full month that give a score, each with the mean of its scores, so one customer's answer counts once. */
export const scored = (f: Facts) => {
  const month = lastFullMonth(f.today);
  return held(f, SurveyResponse).filter((r) => within(r.answered_at, month)).flatMap((response) => {
    const scores = response.answers.flatMap((a) => a.score ?? []);
    return scores.length ? [{ response, score: mean(scores) }] : [];
  });
};
/** Those that are about a case, with the case. */
export const scoredCases = (f: Facts) => {
  const cases = new Map(held(f, SupportCase).map((c) => [c.id, c]));
  return scored(f).flatMap((x) => { const about = cases.get(x.response.case ?? ""); return about ? [{ ...x, about }] : []; });
};
/** The mean score as a figure, or none while nobody gave a score, because no reading is not a reading of nought. */
export const meanScore = (all: readonly { readonly score: number }[], entity?: string): readonly Figure[] =>
  (all.length ? [{ value: twoDecimals(mean(all.map((x) => x.score))), count: all.length, ...(entity === undefined ? {} : { entity }) }] : []);

/** A question for a person, with what it rests on and the records that show it. */
export const question = (id: string, asked: string, options: readonly string[], claim: string, cites: readonly string[]): Rec =>
  record({ id, question: asked, options, status: "open", reasons: [{ claim, kind: "context", citations: cites.map((ref) => ({ ref })) }] });
/** Whether a decision cites one of these records. */
export const citesOne = (r: Rec, paths: ReadonlySet<string>): boolean =>
  ((r.value as Partial<DecisionRecord>).reasons ?? []).some((x) => (x.citations ?? []).some((c) => paths.has(c.ref)));
/** Whether a request was raised from one of these records, given as type/id. */
export const raisedFromOne = (r: Rec, basis: ReadonlySet<string>): boolean => ((r.value as Partial<Request>).basis ?? []).some((b) => basis.has(b));

type Opens = {
  readonly needs: readonly RecordHandle[];
  /** The measures it takes or reads, of which one has to be in use. */
  readonly measures?: readonly [string, ...string[]];
  /** What it raised or opened, and when what that rests on is gone. The activity opens for it, or nobody would be asked to withdraw it. */
  readonly left?: { readonly type: typeof DecisionRecord | typeof Request; readonly gone: (_r: Rec, _f: Facts) => boolean };
};
/** An activity opens once what it needs is there, and also while something it wrote has lost what it rests on. */
export const opensOn = ({ needs, measures, left }: Opens): Guard => {
  const there = has(...needs.map(placeOf)), inUse = measures ? `the measure ${measures.join(" or ")} is in use` : null;
  const says = inUse === null ? there.says : `${there.says}, and ${inUse}`, unanswered = left?.type === Request ? "requested" : "open";
  return {
    says, reads: there.reads, lacks: (f) => (there.holds(f) ? inUse ?? says : there.lacks?.(f) ?? says),
    holds: (f) => (there.holds(f) && (!measures || measures.some((m) => measureOf(f, m)))) || (left !== undefined && (f.records.get(placeOf(left.type)) ?? []).some((r) => r.value["status"] === unanswered && left.gone(r, f))),
  };
};
/** Done when each record that is due stands. A month in which nothing is due is done too, and says why, so nobody is asked to try again. */
export const settled = (says: string, type: RecordHandle, reads: readonly RecordHandle[], due: Due, why: string): Check => {
  const all = standing(says, type, reads, due, why);
  return { ...all, check: (f) => (due(f).length ? all.check(f) : { ok: true, why }) };
};
