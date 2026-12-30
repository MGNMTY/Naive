// How the five processes of 9.2 decide what they can work on, find the policy that counts, and say what they worked out. Pure.

import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Guard, Verdict } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { figureLines, type Figures } from "../figures-and-words.ts";
import { hasAny, kept, toMend, type Kept } from "../records-of-a-run.ts";

/** The approved policy on a subject that is in force today, the newest when there are more, or none. */
export const policyOn = (f: Facts, subject: RegExp): Kept<Policy> | undefined =>
  kept(f, Policy).filter(({ value: p }) => p.status === "approved" && p.effective_from <= f.today && subject.test(`${p.title} ${p.purpose} ${p.scope}`))
    .toSorted((a, b) => b.value.effective_from.localeCompare(a.value.effective_from))[0];

/** What an activity can work on today, and what it cannot and why. */
export interface Work<T> { readonly ready: readonly T[]; readonly blocked: readonly string[] }
/**
 * The guard of an activity that works on several things. It holds when one of them can be worked on, or when there is
 * nothing to do. When everything there is lacks something, or a record cannot be read, it stays shut and says what is lacking.
 */
export const workable = (says: string, needs: readonly RecordHandle[], work: (_f: Facts) => Work<unknown>): Guard => {
  const gone = (f: Facts) => needs.filter((t) => !hasAny(f, t)).map((t) => `there is no ${t.id.replaceAll("-", " ")} yet`);
  const shut = (f: Facts): readonly string[] => { const lacks = [...gone(f), ...toMend(f, needs)]; if (lacks.length) return lacks; const { ready, blocked } = work(f); return ready.length ? [] : blocked; };
  return { says, reads: needs.map(placeOf), lacks: (f) => shut(f).join("; ") || says, holds: (f) => shut(f).length === 0 };
};

const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();
/** Every number a text holds, as it is written there. */
export const numbersIn = (text: string): readonly string[] => text.match(/\d+(?:[.,]\d+)*/g) ?? [];

/**
 * What an activity answers once its tasks have run. The figures come first, each alone on its line, then what was left
 * out, which lowers the grade of the run, and last what is still to do, which fails the check.
 */
export const answer = (figures: Figures, { leftOut = [], toDo = [] }: { readonly leftOut?: readonly string[]; readonly toDo?: readonly string[] } = {}): Verdict => {
  const lines = [
    ...figureLines(figures),
    ...leftOut.map((x) => `Left out: ${oneLine(x)}`), ...toDo.map((x) => `Still to do: ${oneLine(x)}`),
  ];
  return { ok: toDo.length === 0, why: lines.join("\n") || "there was nothing to do", ...(leftOut.length ? { lowers: `${leftOut.length} left out` } : {}) };
};
