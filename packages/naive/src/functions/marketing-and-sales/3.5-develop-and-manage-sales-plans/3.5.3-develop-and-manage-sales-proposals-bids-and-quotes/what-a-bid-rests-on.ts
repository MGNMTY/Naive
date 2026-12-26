// What the activities of 3.5.3 share: the records a bid or a quote rests on as a program reads them, the reviews of a quote,
// and the checks code makes on words a worker wrote. Everything here is pure.
//
// The words of an open question or request are gone through again each time the activity runs. No record says from which
// version of another one its words were drawn, so code cannot tell that they are out of date. The worker is shown the words
// that stand beside the records as they are now, and answers with an empty array when they still hold.
import { filesOf, placeOf, type TypedHandle } from "../../../../engine/program/acts.ts";
import type { Facts, Verdict } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import type { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import type { Opportunity } from "../../../../records/types/opportunity.record.ts";
import type { Quote } from "../../../../records/types/quote.record.ts";
import type { Request } from "../../../../records/types/request.record.ts";

/** The role that performs these activities, as a record names it. */
export const ROLE = "marketing-and-sales-agent";
export const BY_US = { kind: "agent" as const, id: ROLE };

/** The live records of one type, as the type says they are. */
export const of = <T>(f: Facts, type: TypedHandle<T>): readonly T[] => (f.records.get(placeOf(type)) ?? []).map((r) => r.value as unknown as T);
/** The file one record is kept in, which a reason or a choice cites it by. */
export const fileOf = <T>(type: TypedHandle<T>, id = ""): string => (filesOf(type)[0] ?? "").replace("*", id);
/** Some fields of a record under the file it is kept in, which is all a worker is shown of it. */
export const shown = <T, K extends keyof T>(file: string, r: T, ...fields: readonly K[]): { readonly file: string } & Partial<Pick<T, K>> =>
  ({ file, ...Object.fromEntries(fields.map((k) => [k, r[k]])) }) as { readonly file: string } & Partial<Pick<T, K>>;

export const text = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
export const dayOf = (at: string): string => at.slice(0, 10);

/** A sale whose buyer has not gone elsewhere. */
export const notLost = (o: Opportunity): boolean => o.pipeline_stage !== "lost";

/** A quote of ours that has not gone out: one with no status is a draft, as its lifecycle says. */
export const isOurDraft = (q: Quote): boolean => q.direction === "issued" && (q.status ?? "draft") === "draft";
/** The whole price is there: a total, and a price on every line. */
export const isPriced = (q: Quote): boolean => q.total !== undefined && q.lines.every((l) => l.amount !== undefined || l.unit_price !== undefined);
export const saleOf = (sales: readonly Opportunity[], q: Quote): Opportunity | undefined => sales.find((o) => o.id === q.opportunity);
/** The last moment a quote is of use: when the offer is due, or the start of the last day its price holds, whichever comes first. */
export const lastMoment = (q: Quote, sale: Opportunity | undefined): string | undefined =>
  [sale?.solicitation?.due_at, q.valid_until === undefined ? undefined : `${q.valid_until}T00:00:00Z`].filter(text).toSorted((a, b) => Date.parse(a) - Date.parse(b))[0];

/** What the business holds in cash, as a worker is shown it: the figures, and whether they are more than a month old. */
export const cashShown = (m: MoneySummary | undefined, file: string, today: string) => m ? { ...shown(file, m, "cash", "runway_months", "as_of"), more_than_a_month_old: isOld(m, today) } : null;
export const isOld = (m: MoneySummary, today: string): boolean => {
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCMonth(from.getUTCMonth() - 1);
  return Date.parse(m.as_of) < from.getTime();
};

/** The verdict that lets a quote go to whoever approves it, and the other one. A person's words open with one of them. */
export const READY = "Ready for approval", FIX = "Fix and review again";
export const goalOf = (q: Quote): string => `Find what is wrong with quote ${q.id} before anyone approves it`;
export const reviewId = (q: Quote, n: number): string => `quote-review-${q.id}${n > 1 ? `-${n}` : ""}`;
/** The reviews of one quote, the first one first. The goal tells the second review of quote a from the first of quote a-2. */
export const reviewsOf = (f: Facts, q: Quote): readonly Meeting[] => {
  const at = reviewId(q, 1), numberOf = (m: Meeting): number => m.id === at ? 1 : m.id.startsWith(`${at}-`) ? Number(m.id.slice(at.length + 1)) : NaN;
  return of(f, Meeting).filter((m) => m.goal === goalOf(q) && !Number.isNaN(numberOf(m))).toSorted((a, b) => numberOf(a) - numberOf(b));
};
export const isReady = (m: Meeting): boolean => m.status === "closed" && m.outcome?.summary.startsWith(READY) === true;

export type Reason = NonNullable<DecisionRecord["reasons"]>[number];
export type Choice = NonNullable<DecisionRecord["candidates"]>[number];
/** Whether a person can still be told something new by a question: they have neither answered nor withdrawn it. */
export const isUnanswered = (d: DecisionRecord): boolean => d.status === "open" || d.status === "deferred";
export const refsOf = (r: Reason): readonly string[] => (r.citations ?? []).map((c) => c.ref);
/** What is wrong with the records some reasons cite, or null: each cites one, and only what the worker was shown. */
export const uncited = (reasons: readonly Reason[], files: readonly string[]): string | null => {
  if (!reasons.length) return "it gives no reason";
  for (const r of reasons) {
    const strange = refsOf(r).find((x) => !files.includes(x));
    if (!refsOf(r).length) return `"${r.claim}" cites no record`;
    if (strange !== undefined) return `"${r.claim}" cites ${strange}, which is none of the records shown: ${files.join(", ")}`;
  }
  return null;
};

/** A choice a person put on the table, or took off it: no activity draws one up again. */
const isPersons = (c: Choice): boolean => c.proposed_by.kind === "person" || c.withdrawn_by !== undefined;
const personsOf = (was: DecisionRecord | undefined): readonly Choice[] => (was?.candidates ?? []).filter(isPersons);
export const isOnTheTable = (c: Choice): boolean => c.withdrawn_by === undefined;
/** Whether the choices with these ids are there, whoever took one off the table since. */
export const hasChoices = (d: DecisionRecord, ids: readonly string[]): boolean => ids.every((id) => d.candidates?.some((c) => c.id === id));
/** What a worker drew up of the choices, less what is a person's. */
const drawnUp = (was: DecisionRecord | undefined, all: readonly Choice[]): readonly Choice[] => all.filter((c) => !personsOf(was).some((x) => x.id === c.id));
/** The choices as they are kept: the worker's, always in our name, beside what a person put there or took away. */
export const besidePersons = (was: DecisionRecord | undefined, all: readonly Choice[]): readonly Choice[] => [...drawnUp(was, all).map((c) => ({ ...c, proposed_by: BY_US })), ...personsOf(was)];
/** What is wrong with the case for each choice, or null: these choices and no other, each with why and what it rests on. */
export const poorChoices = (was: DecisionRecord | undefined, all: readonly Choice[], ids: readonly string[], files: readonly string[]): string | null => {
  const drawn = drawnUp(was, all), owed = ids.filter((id) => !personsOf(was).some((x) => x.id === id));
  const missing = owed.filter((id) => !drawn.some((c) => c.id === id)), other = drawn.find((c) => !owed.includes(c.id));
  if (missing.length) return `the choice ${missing.join(" and ")} is not there`;
  if (other) return `${other.id} is none of the choices: ${owed.join(", ")}`;
  return drawn.map((c) => poorCase(c, files)).find((why) => why !== null) ?? null;
};
export const poorCase = (c: Choice, files: readonly string[]): string | null => {
  const strange = c.evidence?.find((x) => !files.includes(x));
  if (!text(c.why)) return `the choice ${c.id} does not say why`;
  if (!c.evidence?.length) return `the choice ${c.id} names no record it rests on`;
  return strange === undefined ? null : `the choice ${c.id} rests on ${strange}, which is none of the records shown: ${files.join(", ")}`;
};

/** Whether a request was raised under a name: the first one carries it alone, and a later one with the day it was raised at its end. */
export const isUnder = (id: string, name: string): boolean => id === name || (id.startsWith(name) && /^-\d{4}-\d\d-\d\d$/.test(id.slice(name.length)));
/** The latest of the requests raised under a name. */
export const latestOf = (all: readonly Request[], name: string): Request | undefined => all.filter((r) => isUnder(r.id, name)).toSorted((a, b) => (a.id < b.id ? -1 : 1)).at(-1);

/** An exit check's answer from what is still wrong. It fails too when a worker's words for one of `tasks` were all refused, so old words never pass for gone through. `lowers` says what the work had to do without. */
export const verdict = (f: Facts, tasks: readonly string[], wrong: readonly string[], fine: string, lowers: readonly (string | null)[] = []): Verdict => {
  const bad = [...wrong, ...tasks.filter((t) => f.undrafted?.has(t)).map((t) => `${t} left no words that hold`)], less = lowers.filter(text);
  return bad.length ? { ok: false, why: bad.join("; ") } : { ok: true, why: fine, ...(less.length ? { lowers: less.join("; ") } : {}) };
};
/** Says that no record of a type is there, for a check that passes without it, or null. */
export const without = <T>(f: Facts, type: TypedHandle<T>, what: string): string | null => of(f, type).length ? null : `no record says ${what}`;

/** How the id of each question 3.5.3.3 starts begins. 3.5.3.5 finds the same question by it, and completes it. */
export const BID = "bid-or-not";
/** How the id of each question 3.5.3.10 starts begins. 3.5.3.12 finds the same question by it, and completes it. */
export const ISSUE = "issue-quote";
