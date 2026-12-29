// What a record type's class obliges of it, and whether the repository keeps that obligation.
//
//   obligationsOf("master")        the two things a master record owes, each with the reason
//   unkept("master", known)        which of its class's obligations a record type leaves unkept today
//
// The data model already says what each record type is to the business, in data management's terms (DAMA-DMBOK):
// `master` a lasting fact kept as one current record, `reference` a list other records are read against,
// `transactional` one event at a time that accumulates, `derived` computed from others and never a source of truth.
// Until now the schema's own words were true: "Nothing reads it yet but the check and dataOf". The class was
// declared and obliged nothing, so a record could call itself transactional and still be rewritten in place, or
// call itself master and have no way to say what it was last March.
//
// This module is the other half of that field. A class is a promise about how a record behaves over time, and each
// promise has consequences a check can read:
//
//   master        One current record, so it owes dated versions. It is the only class a phase gate can sensibly ask a
//                 founder to revisit, because it is the only one that is meant to change. It owes a retention
//                 period.
//   transactional An event, so nothing supersedes it: a correction is another event. It must not be dated, because
//                 dating implies a version of the same fact. It owes a retention period.
//   reference     A list other records are read against, so it owes an owner, and a retention period for its old
//                 versions.
//   derived       Computed, so it owes nothing to retention and must be stored nowhere: a derived record with a
//                 table of its own is the same fact in two places.
//
// What is checkable today and what is not. Dating and storage are read off the Postgres shape, which works out
// every record type's table from its schema. Retention is read off nothing, because no field anywhere in the data
// model holds a retention period, which is the gap the document control register exposed: "transcripts are never
// deleted" lives in a conversation and in no place a check can read. So the retention period is reported as unkept
// by every record type of the three classes that owe one, with no baseline, rather than demanded now. The owner of
// a list is reported the same way.
//
// Not built: a golden record is a master record the business has named as one of the few it reviews at a phase
// gate. Nothing marks one yet, and which types they are is a person's judgment, not a rule's.

import type { DataModel } from "./types/records.d.ts";

/** What the data model says a record type is to the business. */
export type DataClass = "master" | "reference" | "transactional" | "derived";
export const CLASSES: readonly DataClass[] = ["master", "reference", "transactional", "derived"];

/** One thing a class obliges, and why it follows from the class rather than from anybody's preference. */
export interface Obligation {
  /** Its name, one of a kind across all classes. */
  readonly what: Owed;
  /** Why the class obliges it, in one sentence, as a refusal would say it. */
  readonly why: string;
  /** Whether a check can read the answer today, or whether nothing holds it yet. */
  readonly checkable: boolean;
}
/** The obligations, named. */
export type Owed = "dated-versions" | "never-dated" | "a-retention-period" | "an-owner-of-the-list" | "stored-nowhere";

const O = (what: Owed, why: string, checkable: boolean): Obligation => ({ what, why, checkable });

/** What each class obliges. Pure, and the one place the consequences of a class are written. */
export const OBLIGATIONS: Readonly<Record<DataClass, readonly Obligation[]>> = {
  master: [
    O("dated-versions", "one current record that is edited, so what it said before must still be readable, which is a version with a date", true),
    O("a-retention-period", "a lasting fact, so how long the business keeps it is the business's to state and nobody's to assume", false),
  ],
  transactional: [
    O("never-dated", "an event, and an event does not get a later version of itself: a correction is another event", true),
    O("a-retention-period", "it accumulates, so how long the business keeps it is the business's to state and nobody's to assume", false),
  ],
  reference: [
    O("an-owner-of-the-list", "other records are read against it, so a change to it changes their meaning, which needs somebody answerable", false),
    O("a-retention-period", "a record read against an old version of the list must still be readable against it", false),
  ],
  derived: [
    O("stored-nowhere", "computed from other records and never a source of truth, so a table of its own would hold the same fact twice", true),
  ],
};

/** What a record type's class obliges, or none when it declares no class. Pure. */
export const obligationsOf = (data: string | undefined): readonly Obligation[] =>
  (CLASSES as readonly string[]).includes(data ?? "") ? OBLIGATIONS[data as DataClass] : [];

/** What the repository can tell us about one record type, read off the data model and the Postgres shape. */
export interface Known {
  /** True when a table of its own is made for it. */
  readonly stored: boolean;
  /** True when its table carries an application-time period, so one fact has versions that do not overlap. */
  readonly dated: boolean;
  /** True when anything in the repository states how long the business keeps it. Nothing does yet. */
  readonly retained: boolean;
  /** True when anything names who answers for the list. Nothing does yet. */
  readonly owned: boolean;
}

/** Whether one obligation is kept, given what the repository knows. Pure. */
export const keeps = (what: Owed, known: Known): boolean => {
  switch (what) {
    case "dated-versions": return known.dated;
    case "never-dated": return !known.dated;
    case "stored-nowhere": return !known.stored;
    case "a-retention-period": return known.retained;
    case "an-owner-of-the-list": return known.owned;
  }
};

/** One record type's unkept obligations, in the order the class names them. Pure. */
export const unkept = (data: string | undefined, known: Known): readonly Obligation[] =>
  obligationsOf(data).filter((o) => !keeps(o.what, known));

/** A record type as this module reads it: just its id and its class. */
export type Typed = Pick<DataModel["records"][number], "id"> & { readonly data?: string };

/** Every record type with no class at all, sorted. A class is the promise; without one nothing follows. Pure. */
export const unclassed = (records: readonly Typed[]): readonly string[] =>
  records.filter((r) => !(CLASSES as readonly string[]).includes(r.data ?? "")).map((r) => r.id).sort();
