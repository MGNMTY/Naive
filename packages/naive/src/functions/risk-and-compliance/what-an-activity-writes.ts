// What an activity of this function writes, stated beside its element before it is built. Each of the eleven activities that
// write no record today has a `what-it-writes.ts` in its own folder: the record type it writes, the fields it fills, the
// records it reads, and what it does when one of them is missing, not good enough, changed or taken back.
// `what-the-activities-write-test.ts` holds every one of them. Not built: every body refuses, and no program calls one.

import { Effect } from "effect";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import type { ElementId } from "../../core/element-id.ts";
import type { FieldOf, TypedHandle } from "../../engine/program/acts.ts";
import type { Facts, Rec } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";

/** A record type the activity cannot go on without, and why. Work that does not need it still goes on. */
export type Waits = { readonly type: string; readonly why: string };
/** What one run of an activity leaves: the records to write, what it waits on, and in a sentence what it found. */
export type Outcome = { readonly records: readonly Rec[]; readonly waits: readonly Waits[]; readonly why: string };

/** What the activity does about an input that is not as it should be, one sentence each. */
export type Inputs = {
  readonly missing: string;
  readonly poor: string;
  readonly changed: string;
  readonly taken_back: string;
};

/** One record type an activity writes, and the only fields of it the activity fills. */
export type Writing = { readonly record: RecordHandle; readonly fields: readonly string[] };
/** Names the fields an activity fills, so the compiler refuses one the record does not have. */
export const writing = <T>(record: TypedHandle<T>, ...fields: readonly [FieldOf<T>, ...FieldOf<T>[]]): Writing => ({ record, fields });

/** What one activity writes: the specification a person agrees, and the work that has to keep it. */
export type WhatItWrites = {
  readonly element: ElementId;
  readonly does: string;
  readonly writes: readonly [Writing, ...Writing[]];
  readonly reads: readonly RecordHandle[];
  readonly inputs: Inputs;
  readonly work: (_facts: Facts) => Effect.Effect<Outcome, NaiveError>;
};

/** The refusal every body gives until the specification is agreed and built. */
export const notBuilt = (element: ElementId): CannotRun => new CannotRun({ message: `what ${element} writes is not built` });
