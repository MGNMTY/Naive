// What the activities of 3.5.3 share: the records a bid or a quote rests on as a program reads them, the reviews of a quote,
// and the checks code makes on words a worker wrote. Everything here is pure.
//
// The words of an open question or request are gone through again each time the activity runs. No record says from which
// version of another one its words were drawn, so code cannot tell that they are out of date. The worker is shown the words
// that stand beside the records as they are now, and answers with an empty array when they still hold.
import type { TypedHandle } from "../../../../engine/program/acts.ts";
import type { Facts } from "../../../../engine/program/program.ts";
import type { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import type { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import type { Opportunity } from "../../../../records/types/opportunity.record.ts";
import type { Quote } from "../../../../records/types/quote.record.ts";
import { drawnUp, isTheirs, type Candidate } from "../../reasons-and-choices.ts";
import { all } from "../../what-a-run-reads.ts";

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
  return all(f, Meeting).filter((m) => m.goal === goalOf(q) && !Number.isNaN(numberOf(m))).toSorted((a, b) => numberOf(a) - numberOf(b));
};
export const isReady = (m: Meeting): boolean => m.status === "closed" && m.outcome?.summary.startsWith(READY) === true;

/** Whether the choices with these ids are there, whoever took one off the table since. */
export const hasChoices = (d: DecisionRecord, ids: readonly string[]): boolean => ids.every((id) => d.candidates?.some((c) => c.id === id));
/** What is wrong with the case for each choice, or null: these choices and no other, each with why and what it rests on. */
export const poorChoices = (was: DecisionRecord | undefined, choices: readonly Candidate[], ids: readonly string[], files: readonly string[]): string | null => {
  const drawn = drawnUp({ candidates: choices }, was), theirs = (was?.candidates ?? []).filter(isTheirs), owed = ids.filter((id) => !theirs.some((x) => x.id === id));
  const missing = owed.filter((id) => !drawn.some((c) => c.id === id)), other = drawn.find((c) => !owed.includes(c.id));
  if (missing.length) return `the choice ${missing.join(" and ")} is not there`;
  if (other) return `${other.id} is none of the choices: ${owed.join(", ")}`;
  return drawn.map((c) => poorCase(c, files)).find((why) => why !== null) ?? null;
};
export const poorCase = (c: Candidate, files: readonly string[]): string | null => {
  const strange = c.evidence?.find((x) => !files.includes(x));
  if (!text(c.why)) return `the choice ${c.id} does not say why`;
  if (!c.evidence?.length) return `the choice ${c.id} names no record it rests on`;
  return strange === undefined ? null : `the choice ${c.id} rests on ${strange}, which is none of the records shown: ${files.join(", ")}`;
};

/** Says that no record of a type is there, for a check that passes without it, or null. */
export const without = <T extends object>(f: Facts, type: TypedHandle<T>, what: string): string | null => all(f, type).length ? null : `no record says ${what}`;

/** How the id of each question 3.5.3.3 starts begins. 3.5.3.5 finds the same question by it, and completes it. */
export const BID = "bid-or-not";
/** How the id of each question 3.5.3.10 starts begins. 3.5.3.12 finds the same question by it, and completes it. */
export const ISSUE = "issue-quote";
