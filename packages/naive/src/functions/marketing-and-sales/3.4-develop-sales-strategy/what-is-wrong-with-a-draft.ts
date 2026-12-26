// What 3.4 holds every draft to, beyond what all of category 3.0 does. Code never judges the wording. It asks whether the
// words carry what they were drafted from, and says all that is wrong at once. One test does three jobs: it sends a draft
// back that leaves something out, it finds an open question that a changed record has made out of date, and it is the exit
// check. Where a record says nothing, the prompt gives the words to use for that, so code can tell that they were said.
//
// A change that the words cannot show is not seen: a description nobody quotes, or a name that was taken off a list.
// Everything here is pure.
import type { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { citedIn, miscited, ours, tooFew, type Reason } from "../reasons-and-choices.ts";

/** Everything found wrong, as one reason, or null. */
export const firstOf = (wrong: readonly (string | null | false | undefined)[]): string | null => wrong.filter((w): w is string => typeof w === "string").join("; ") || null;

/** Whether two lists hold the same things, in whatever order. */
export const sameSet = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((x) => b.includes(x));


/** What is wrong with what the reasons of a question cite: each record that counts is cited, and none that does not. `mayCiteNone` picks a reason that may cite nothing, because it says that a record is not there. */
export const citedWrongly = (d: Pick<DecisionRecord, "reasons">, counts: readonly string[], mayCiteNone?: (_r: Reason) => boolean): string | null => {
  const left = counts.filter((c) => !citedIn(d.reasons).includes(c));
  return firstOf([left.length > 0 && `no reason cites ${left.join(", ")}`, miscited(d.reasons ?? [], counts, mayCiteNone)]);
};
/** What is wrong with a set of choices as such: there are too few, two have one id, or one we drafted does not say why. */
export const poorSet = (d: Pick<DecisionRecord, "candidates">): string | null => firstOf([tooFew(d.candidates ?? []), ours(d).some((c) => !c.why) && "a choice does not say why"]);
