// 9.4.2.5: what a finished project cost and brought back, and the result of each thing its approval expected, written beside that expectation.
import { modify } from "../../../../../engine/program/acts.ts";
import { task, type Facts, type Task } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { moneyForecasts } from "../../../money-forecasts.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { booked, currenciesIn, debitOf, lastMonth, monthOf, type Entry, type Line } from "../../../the-books.ts";
import { APPROVAL, decisionsOn, directionOf, projectsIn, type Plan } from "../../project-money.ts";
import { amountInWords, leftOut, numbersIn, sum, type Figures } from "../../../figures-and-words.ts";

type Outcome = NonNullable<DecisionRecord["outcomes"]>[number];
const finished = (f: Facts): readonly Plan[] => projectsIn(f, "completed");
/** The day the last milestone was met, or the day the project was to end when none was written down. */
const metOn = (p: Plan): string | undefined => (p.value.milestones ?? []).flatMap((m) => m.met ?? []).toSorted().at(-1);
const finishOf = (p: Plan): string | undefined => metOn(p) ?? p.value.ends;

const linesOn = (p: Plan, e: Entry): readonly Line[] => e.value.lines.filter((l) => l.project === p.id);
/** The one currency a project is counted in: that of its budget, or of its entries when it has none. Null while they differ, because two currencies are never added. */
const currencyOf = (f: Facts, p: Plan): string | null => {
  const all = [...new Set([...(p.value.budget ? [p.value.budget.currency] : []), ...currenciesIn(booked(f).flatMap((e) => linesOn(p, e)))])];
  return all.length === 1 ? all[0] ?? null : null;
};
/** The accounts the project's costs are booked to. What comes back on one of them is a refund, and on any other it is income. */
const costAccounts = (f: Facts, p: Plan): ReadonlySet<string> => new Set(booked(f).flatMap((e) => linesOn(p, e).filter((l) => l.debit).map((l) => l.account)));
const costOf = (f: Facts, p: Plan): number => { const accounts = costAccounts(f, p); return sum(booked(f).flatMap((e) => linesOn(p, e).filter((l) => accounts.has(l.account)).map(debitOf))); };
/** The entries since the finish that hold income of the project, with what each brought in. */
const income = (f: Facts, p: Plan): readonly { readonly id: string; readonly amount: number }[] => {
  const accounts = costAccounts(f, p), from = finishOf(p)?.slice(0, 7);
  return from === undefined ? [] : booked(f).filter((e) => monthOf(e) >= from).flatMap((e) => { const lines = linesOn(p, e).filter((l) => l.credit && !accounts.has(l.account)); return lines.length ? [{ id: e.id, amount: sum(lines.map((l) => -debitOf(l))) }] : []; });
};
const earned = (f: Facts, p: Plan): number => sum(income(f, p).map((e) => e.amount));

/** The approval the project was agreed by, while it stands. */
const approvalOf = (f: Facts, p: Plan): Kept<DecisionRecord> | undefined => decisionsOn(f, p).filter((d) => d.value.status === "decided" && (p.value.decision === undefined || d.id === p.value.decision)).toSorted((a, b) => (b.value.decided_at ?? "").localeCompare(a.value.decided_at ?? ""))[0];
/** The forecast that stood when the money was approved, even after a later one replaced it. */
const forecastThen = (f: Facts, p: Plan): Kept<Forecast> | undefined => {
  const all = moneyForecasts(f).filter((x) => x.value.project === p.id && (x.value.status === "approved" || x.value.status === "superseded")).toSorted((a, b) => (a.value.updated ?? "").localeCompare(b.value.updated ?? "")), day = approvalOf(f, p)?.value.decided_at?.slice(0, 10);
  return all.findLast((x) => day !== undefined && (x.value.updated ?? "") <= day) ?? all[0];
};
/** The last month of a period such as 2026-02, 2026-Q1, 2026-H1 or 2026. Null for one that is not a time, which is then taken whole. */
const endOf = (period: string): string | null => {
  const [, year, part] = /^(\d{4})(?:-(\d\d|Q[1-4]|H[12]))?$/.exec(period) ?? [];
  if (!year) return null;
  const month = !part ? 12 : part.startsWith("Q") ? Number(part.slice(1)) * 3 : part.startsWith("H") ? Number(part.slice(1)) * 6 : Number(part);
  return `${year}-${String(month).padStart(2, "0")}`;
};
const isMoney = (o: Outcome): boolean => o.id === "money" && !o.measure;
const expected = (f: Facts, p: Plan): number | null => {
  const x = forecastThen(f, p), due = x?.value.lines.filter((l) => l.amount && l.amount.currency === (currencyOf(f, p) ?? l.amount.currency) && directionOf(l) === "in" && (endOf(l.period) ?? "") <= lastMonth(f.today));
  return due?.length ? sum(due.map((l) => l.amount?.value ?? 0)) : numbersIn(approvalOf(f, p)?.value.outcomes?.find(isMoney)?.projected ?? "")[0] ?? null;
};

/** The newest reading of what was promised, taken once the project was finished. One before that settles nothing. */
const readingOf = (f: Facts, p: Plan, metric: string): Kept<MetricReading> | undefined => { const from = finishOf(p); return from === undefined ? undefined
  : kept(f, MetricReading).filter((r) => r.value.metric === metric && (r.value.scenario ?? "actual") === "actual" && r.value.as_of.slice(0, 10) >= from).toSorted((a, b) => b.value.as_of.localeCompare(a.value.as_of))[0]; };
type Found = Pick<Outcome, "actual" | "result" | "evidence">;
/** Short of what was expected is no result before the day it was expected by. */
const graded = (o: Outcome, today: string, reached: boolean, some: boolean): NonNullable<Outcome["result"]> => reached ? "met" : o.by && o.by >= today ? "pending" : some ? "partly" : "missed";
const foundFor = (f: Facts, p: Plan, o: Outcome): Found | null => {
  if (isMoney(o)) {
    const target = numbersIn(o.projected)[0], got = earned(f, p), currency = currencyOf(f, p);
    // A project nobody gave a day it ended on has no income since then to judge.
    return target === undefined || !p.value.budget || currency === null || finishOf(p) === undefined ? null : { actual: amountInWords({ value: got, currency }), result: graded(o, f.today, got >= target, got > 0), evidence: income(f, p).map((e) => `journal-entry/${e.id}`) };
  }
  const benefit = p.value.benefits?.find((b) => b.metric !== undefined && b.metric === o.measure), reading = o.measure === undefined ? undefined : readingOf(f, p, o.measure);
  if (benefit?.target === undefined || !reading) return null;
  // A promise of fewer or less is kept from above.
  const { target, what } = benefit, { value } = reading.value, less = /\b(fewer|less|lower\w*|reduc\w+|cut|cuts|cutting|shorter|shorten\w*|faster)\b/i.test(what);
  return { actual: String(value), result: graded(o, f.today, less ? value <= target : value >= target, !less && value > 0), evidence: [`metric-reading/${reading.id}`] };
};
/** An outcome with what was found. One a person recorded is theirs, and one that says the same already keeps its day. */
const withResult = (f: Facts, p: Plan, o: Outcome): Outcome => {
  const found = o.recorded_by ? null : foundFor(f, p, o);
  return !found || o.actual === found.actual && o.result === found.result && JSON.stringify(o.evidence ?? []) === JSON.stringify(found.evidence) ? o : { ...o, ...found, recorded_at: `${f.today}T00:00:00Z` };
};
/** What to add to each approval 9.4.1.3 raised. A decision another process raised is that process's, so its project has figures alone. */
const results = (f: Facts) => finished(f).flatMap((p) => {
  const was = approvalOf(f, p), outcomes = was?.value.outcomes?.map((o) => withResult(f, p, o));
  return was?.id.startsWith(APPROVAL) && outcomes?.some((o, i) => o !== was.value.outcomes?.[i]) ? [{ id: was.id, value: { ...was.value, outcomes } }] : [];
});

export const RESULT_READS = [Project, DecisionRecord, JournalEntry, MetricReading] as const;
/** What keeps a finished project from being measured. */
const missingOn = (f: Facts, p: Plan): readonly string[] => [
  ...(currencyOf(f, p) === null && booked(f).some((e) => linesOn(p, e).length) ? [`every journal-entry of project ${p.id} in the currency of its budget`] : []),
  ...(finishOf(p) === undefined ? [`the day project ${p.id} was finished`] : []),
];
export const projectsToMeasure = goodEnough({
  says: "a finished project has its approval, booked entries that name it, and readings of what it promised", needs: RESULT_READS,
  lacking: (f) => finished(f).length && !kept(f, JournalEntry).some((e) => e.value.lines.some((l) => l.project)) ? ["a journal-entry that says which project it is for"] : finished(f).every((p) => missingOn(f, p).length) ? finished(f).flatMap((p) => missingOn(f, p)) : [],
});
export const addsResults: Readonly<Record<string, Task>> = {
  "9.4.2.5.N1": task.code.compute({ title: "Write what happened beside what the approval expected", act: modify(DecisionRecord, ["outcomes"], { ids: [APPROVAL], while: { field: "status", is: ["decided"] } }), reads: RESULT_READS, mayRead: [Forecast], compute: results }),
};
/** Why a finished project has a figure left out. */
export const besideTheReturns = (f: Facts): readonly string[] => leftOut(finished(f).flatMap((p) => missingOn(f, p)), "the records lack it");
export const projectReturns = (f: Facts): Figures => {
  const each = (figure: (_p: Plan) => unknown) => Object.fromEntries(finished(f).map((p) => [p.id, figure(p)]));
  return {
    "What it cost in the end against its budget": each((p) => ({ cost: currencyOf(f, p) === null ? null : costOf(f, p), budget: p.value.budget?.value ?? null })),
    "How many days late or early it finished": each((p) => { const met = metOn(p); return met && p.value.ends ? (Date.parse(met) - Date.parse(p.value.ends)) / 86400000 : null; }),
    "What it has earned since, against what was forecast": each((p) => ({ earned: currencyOf(f, p) === null || finishOf(p) === undefined ? null : earned(f, p), expected: expected(f, p) })),
  };
};
