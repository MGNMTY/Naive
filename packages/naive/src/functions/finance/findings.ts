// What an activity of Internal controls (9.8) or Taxes (9.9) makes of its records: what it asks for, what it cannot settle
// yet, and its figures. The entry guard and the exit checks are worked out from that, so each activity says it once.
import { placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import type { Check, Facts, Guard } from "../../engine/program/program.ts";
import { askedFor, type Asking, type Want } from "./asks-for-records.ts";
import { metWith, type Figures } from "./figures-and-words.ts";
import { hasAny, refused } from "./records-of-a-run.ts";

type Handles = readonly TypedHandle<unknown>[];
/** The day `n` months after a day. A month too short for it gives its last day, so a month after 31 January is 28 February. */
export const addMonths = (day: string, n: number): string => {
  const [y = 0, m = 1, d = 1] = day.slice(0, 10).split("-").map(Number), last = new Date(Date.UTC(y, m + n, 0));
  return new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(d, last.getUTCDate()))).toISOString().slice(0, 10);
};
/** A sentence a record holds, without the full stop it may end in, to stand inside another sentence. */
export const plain = (text: string): string => text.trim().replace(/\.+$/, "");

export interface Findings {
  readonly wants: readonly Want[];
  readonly lacks: readonly string[];
  readonly figures: Figures;
  /** Something is settled although nothing is asked for: a figure, or a choice put to a person. */
  readonly ready?: boolean;
  /** What was left out of a result that stands without it. */
  readonly notes?: readonly string[];
}
/** One activity that finds. `reads` are the types it cannot do without. */
export interface Finder {
  readonly from: string;
  readonly reads: Handles;
  /** The types it can do without a record of, but one that is there and says too little holds it up, so it waits for them. */
  readonly awaits?: Handles;
  /** The types it looks at and never waits for. */
  readonly mayRead?: Handles;
  readonly find: (_f: Facts) => Findings;
}
/** The types it reads beside those it needs. */
export const looksAt = (a: Finder): Handles => [...new Set([...a.awaits ?? [], ...a.mayRead ?? []])];
/** The same activity as one that asks: what it finds it wants, and what it reads beside what it needs. */
export const asking = (a: Finder & Pick<Asking, "types">): Finder & Asking => ({ ...a, mayRead: looksAt(a), wants: (f) => a.find(f).wants });

/** What an activity still lacks: a type it cannot do without that has no record, and a record its schema refuses. */
const unread = (f: Facts, a: Finder): readonly string[] => [
  ...a.reads.filter((t) => !hasAny(f, t)).map((t) => `a record of type ${t.id}`),
  ...refused(f, [...a.reads, ...looksAt(a)]).map((r) => `a mended ${r}, which its schema refuses`),
];
/** The entry guard: every type it needs is there and readable, and something can be settled. What cannot is named. */
export const entry = (a: Finder, words: string): Guard => {
  const lacks = (f: Facts): readonly string[] => {
    const gone = unread(f, a);
    if (gone.length) return gone;
    const found = a.find(f);
    return found.wants.length || found.ready ? [] : found.lacks;
  };
  return { says: words, reads: [...a.reads, ...a.awaits ?? []].map(placeOf), lacks: (f) => lacks(f).join(", and "), holds: (f) => !lacks(f).length };
};
/** The check of an activity that works out figures: it says them, and is graded lower by what had to be left out. */
export const said = (a: Finder, words: string): Check => ({
  says: words, reads: [...new Set([...a.reads, ...looksAt(a)].map(placeOf))],
  check: (f) => { const { lacks, figures, notes = [] } = a.find(f); return metWith(figures, [...lacks.map((l) => `it still lacks ${l}`), ...notes]); },
});
/** The exit check of an activity that asks: each want is asked for in words that hold, and its figures are said. */
export const settled = (a: Finder & Asking, words: string): Check => askedFor(a, words, said(a, words));
