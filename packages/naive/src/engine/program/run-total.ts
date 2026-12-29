// What a run used, in one sentence for the person who started it, from the entries each answer of a model left.
// It gives tokens and no money, because the record that holds a price from a date is not built.
import type { CostEntry } from "./keeper.ts";

const n = (count: number): string => count.toLocaleString("en-US");

/** The total of a run's entries, or null when no model was asked, as with saved answers. An unknown amount is said and never counted as none. Pure. */
export function usedText(entries: readonly CostEntry[]): string | null {
  const answered = entries.flatMap((e) => e.unanswered ? [] : [e]), lost = entries.length - answered.length;
  if (!lost && answered.every((e) => e.tokens_in + e.tokens_out === 0)) return null;
  const sum = (of: (_e: (typeof answered)[number]) => number): string => n(answered.reduce((all, e) => all + of(e), 0));
  const own = answered.filter((e) => e.estimate).length;
  return [
    ...(answered.length ? [`It used ${sum((e) => e.tokens_in)} tokens in and ${sum((e) => e.tokens_out)} out, over ${n(answered.length)} answer${answered.length === 1 ? "" : "s"} of the model.`] : []),
    ...(own ? [`Naive counted ${own === answered.length ? "them" : `${n(own)} of those answers`} itself, because the provider gave no count.`] : []),
    ...(lost ? [`${n(lost)} request${lost === 1 ? "" : "s"} got no answer, and what ${lost === 1 ? "it" : "they"} used is unknown.`] : []),
  ].join(" ");
}
