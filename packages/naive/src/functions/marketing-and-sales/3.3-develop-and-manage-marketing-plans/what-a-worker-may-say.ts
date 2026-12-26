// What code holds the words of a worker against, for the processes of 3.3 whose activities ask a person a question or ask
// another function for something. A worker writes claims and requests. Code checks that each number in them was shown to
// it and that each record they name is there. The rest of the words are the worker's, and nobody here judges them.
//
// It also holds how those activities tell a question or a request that still waits from one a person has answered, because
// an answered one is never written over. Everything here is pure.
import type { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import type { Request } from "../../../records/types/request.record.ts";
import { placeOf, type TypedHandle } from "../../../engine/program/acts.ts";
import type { Check, Facts, Guard } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";

/** Who drafts what these activities put to a person. */
export const AGENT: { readonly kind: "agent"; readonly id: string } = { kind: "agent", id: "marketing-and-sales-agent" };

/** The records of a type as the facts hold them, in the shape the type's schema gives them. */
export const valuesOf = <T>(f: Facts, type: TypedHandle<T>): readonly T[] => (f.records.get(placeOf(type)) ?? []).map((r) => r.value as T);

/** A guard over the records of the given types, in words. `reads` names only the types whose absence closes it, because the runner asks for those. */
export const once = (says: string, reads: readonly RecordHandle[], holds: Guard["holds"]): Guard => ({ says, reads: reads.map(placeOf), holds });

/** An exit check that lists what is still wrong. `wrong` is empty once the activity is done. */
export const nothingWrong = (says: string, reads: readonly RecordHandle[], wrong: (_f: Facts) => readonly string[]): Check => ({
  says,
  reads: reads.map(placeOf),
  check: (f) => { const all = wrong(f); return all.length ? { ok: false, why: all.join("; ") } : { ok: true, why: says }; },
});
/** What each of these tasks was refused for, in an exit check: a record that is missing for that reason is a failure, and one a worker had no cause to write is none. */
export const refusedIn = (f: Facts, ...tasks: readonly string[]): readonly string[] => tasks.flatMap((t) => { const why = f.undrafted?.get(t); return why === undefined ? [] : [`${t} wrote nothing that holds up: ${why}`]; });

export type Reason = NonNullable<DecisionRecord["reasons"]>[number];

/** Every number in a text, as a number, so 9,000 and 9000 are one and so are 05 and 5. */
const numbersIn = (text: string): readonly number[] => (text.match(/(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/g) ?? []).map((n) => Number(n.replaceAll(",", "")));
/** What is wrong when a text gives a number that is nowhere in what the worker was shown, or null. */
export const madeUpNumber = (text: string, shown: unknown): string | null => {
  const there = new Set(numbersIn(JSON.stringify(shown))), n = numbersIn(text).find((x) => !there.has(x));
  return n === undefined ? null : `"${text}" gives the number ${n}, which is in nothing you were shown`;
};

/** The records some reasons rest on, as type/id. */
export const citedIn = (reasons: readonly Reason[] | undefined): readonly string[] => [...new Set((reasons ?? []).flatMap((r) => (r.citations ?? []).map((c) => c.ref)))];
/** What is wrong with a decision's reasons, or null: there is none, one gives a number nobody showed, or one names a record it was not shown. */
export const wrongReason = (reasons: readonly Reason[] | undefined, shown: unknown, refs: readonly string[]): string | null => {
  if (!reasons?.length) return "it gives no reason";
  const strange = citedIn(reasons).find((ref) => !refs.includes(ref));
  if (strange !== undefined) return `it rests on ${strange}, and you may name only ${refs.join(", ")}`;
  return reasons.map((r) => madeUpNumber(r.claim, shown)).find((x) => x !== null) ?? null;
};

/** Whether a question still waits for a person's answer. A person who put it off has not answered it. */
export const unanswered = (d: DecisionRecord): boolean => d.status === "open" || d.status === "deferred";

/** The requests raised about one thing: the first, and those raised beside it on a later day once it was answered, latest first. */
export const raisedAbout = (requests: readonly Request[], id: string): readonly Request[] =>
  requests.filter((r) => r.id === id || (r.id.startsWith(`${id}-`) && /^\d{4}-\d{2}-\d{2}$/.test(r.id.slice(id.length + 1)))).toSorted((a, b) => (a.id < b.id ? 1 : -1));
/** The one of those that nobody has answered yet. A person who withdrew one has answered it. */
export const waiting = (raised: readonly Request[]): Request | undefined => raised.find((r) => (r.status ?? "requested") === "requested");
/** The id of the next request about a thing: its own, or its own with today's day once an earlier one was answered. */
export const nextId = (raised: readonly Request[], id: string, today: string): string => (raised.length ? `${id}-${today}` : id);
