// What becomes of a person's no after the run it was given to (EE-644, docs/master/B15-programs/no-is-kept.md). The run's
// line in the run log keeps it with its reason and what it rested on, and the next run of the process reads it there. The
// model is docs/master/B15-programs/models/kept-no/KeptNo.tla. The runner that keeps and holds is ./run.ts; this file
// holds the parts of it that are pure.

import { Schema } from "effect";

/** One no of a person, as a run's line in the run log keeps it. */
export const KeptNo = Schema.Struct({
  /** The step that asked, and the record it asked about, as `place/id`. */
  step: Schema.String,
  record: Schema.String,
  /** The task whose question it answered: another question about the same record is still put. */
  asks: Schema.String,
  /** Whether the record was there already. A draft or a kept record of the same id is then something else. */
  live: Schema.Boolean,
  /** The version of the words they said no to. */
  words: Schema.String,
  by: Schema.String,
  /** The day they said it, their reason where they gave one, and the day they want to be asked again where they named one. */
  on: Schema.String,
  why: Schema.optionalKey(Schema.String),
  until: Schema.optionalKey(Schema.String),
  /** The version of each record the step looked at, by `place/id`. */
  rests: Schema.Record(Schema.String, Schema.String),
  /** Whether the step is unfinished because of it, so there is nothing to do in it until the no falls. */
  holds: Schema.Boolean,
});
export type KeptNo = typeof KeptNo.Type;
/** What tells one no from another: the step, the record and the question. Pure. */
export const keyOf = (no: Pick<KeptNo, "step" | "record" | "asks">): string => `${no.step}|${no.record}|${no.asks}`;

/** What a step looks at: the version of each record, by `place/id`. */
export type Looked = Readonly<Record<string, string>>;

const isDay = (day: string): boolean => /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
/** Why a no cannot wait for the day a person named, or null. Pure. */
export const badDay = (until: string, today: string): string | null =>
  !isDay(until) ? `${until} is no day. Write it as 2026-12-31` : until <= today ? `${until} has come already, so name a later day to be asked again` : null;

/** The records that are new, gone or say something else since a person said no, as `place/id`. Pure. */
export const movedSince = (no: KeptNo, now: Looked): readonly string[] =>
  [...new Set([...Object.keys(no.rests), ...Object.keys(now)])].filter((at) => no.rests[at] !== now[at]).toSorted();
/** Whether the day a person named has come. Pure. */
export const dayCame = (no: KeptNo, today: string): boolean => no.until !== undefined && no.until <= today;
/** Whether a no still answers a question about this record as it is worded now. Pure. */
export const stillNo = (no: KeptNo, words: string, now: Looked, today: string): boolean => !dayCame(no, today) && (no.words === words || !movedSince(no, now).length);

const idOf = (at: string): string => at.slice(at.lastIndexOf("/") + 1);
/** A no in words: who, about what, when and why. Pure. */
export const saidNo = (no: KeptNo, about = ` to ${idOf(no.record)}`): string => `${no.by} said no${about} on ${no.on}${no.why ? `: ${no.why.replace(/[.\s]+$/, "")}` : ""}`;
/** When a person is asked again, in words. Pure. */
export const askedWhen = (no: KeptNo): string => `asked again when ${[...new Set(Object.keys(no.rests).map((at) => at.slice(0, at.lastIndexOf("/"))))].toSorted().join(" or ") || "what it rests on"} changes${no.until ? `, or on ${no.until}` : ""}`;
/** Why a person is asked again though they said no, or null while nothing says so. Pure. */
export const whyAgain = (no: KeptNo, now: Looked, today: string): string | null => {
  const moved = movedSince(no, now);
  return dayCame(no, today) ? `asked again about ${idOf(no.record)}: it is ${today}, and ${no.until} is the day ${no.by} named. ${saidNo(no)}`
    : moved.length ? `asked again about ${idOf(no.record)}: ${moved.map(idOf).join(", ")} changed since ${saidNo(no, "")}` : null;
};
/** The first day a person is to be asked again on, of the noes that hold a step. Pure. */
export const nextDay = (noes: readonly KeptNo[]): string | null => noes.flatMap((n) => (n.holds && n.until ? [n.until] : [])).toSorted()[0] ?? null;
