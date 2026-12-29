// What an activity that writes no record today is to write: the shape of one specification.
//
// Each process of this function that has such an activity states them in its own `what-it-writes.ts`, and
// ./what-it-writes.ts lists them all. A specification is what a person agrees before the activity's element and program
// change. Nothing here changes what an activity does: ./accept-writing.ts says what an activity still lacks against it.
import type { ElementId } from "../../core/element-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";

/**
 * What an activity does about an input it lacks. `wait`: it does not begin. `ask`: it does not begin, and it raises a
 * request for the input to whoever owns it. `go on`: it begins, and says in what it writes that the input was not there.
 */
export type Lack = { readonly does: "wait" | "ask" | "go on"; readonly says: string };

/**
 * What an activity does when an input it has used changes or is taken back. `open again`: the activity is due again and
 * offers a new version. `keep`: what it wrote says what was true that day and stays as it is. What becomes of a version a
 * person has already approved is not settled here.
 */
export type Later = { readonly does: "open again" | "keep"; readonly says: string };

/** One record type an activity reads, and what it does in each of the four cases where the input is not there as it should be. */
export type InputRule = {
  readonly record: RecordHandle;
  /** The fields that have to be filled before the input is good enough to work from, and the same in words. */
  readonly enough: { readonly fields: readonly [string, ...string[]]; readonly says: string };
  /** What some of its fields say when there is work to do, such as a control test that came out as failed. */
  readonly calls?: Readonly<Record<string, string | boolean>>;
  /** What a test's record says in fields that call for the work with more than one value, such as a device or an account. A rule of the activity settles which do, and it is no part of what was agreed. */
  readonly shows?: Readonly<Record<string, string | boolean>>;
  /** How the names of the records it works from begin, where only those of one process call for the work. */
  readonly named?: string;
  readonly missing: Lack;
  readonly weak: Lack;
  readonly changed: Later;
  readonly takenBack: Later;
};

/** Where one field's value comes from: the input fields it rests on as `<record type>.<path>`, or who says it. */
export type From = readonly [string, ...string[]];
export const A_PERSON = "a person", THE_CLOCK = "the business clock", THE_RUN = "this activity";

export type FieldRule = { readonly from: From; readonly says: string };

/**
 * One record an activity leaves. `create` makes a record and `modify` changes named fields of one that is there. `ask`
 * raises a request for a record another function alone may write: `fields` are then what the answer has to fill, all of
 * a new record or, with `change`, the fields to change on one that is there.
 *
 * A write with `onlyIf` is owed only when that is so, and an activity that leaves none of it can be done. At least one
 * write of an activity has no `onlyIf`, so an activity never ends with nothing to show for it.
 */
export type Write = {
  readonly act: "create" | "modify" | "ask";
  readonly record: RecordHandle;
  /** How many there are and what each is about, such as "one for each system a supplier stops fixing within a year". */
  readonly one: string;
  readonly change?: true;
  readonly onlyIf?: string;
  /** How many more there are that code makes by itself, beside the ones that are written one for each thing found. */
  readonly besides?: number;
  /** The states of the record it changes in which it writes. The process that made the record holds the first one (EE-646). */
  readonly while?: readonly [string, ...string[]];
  /** Fields the record can't have yet when it is made, such as what a trial showed before its plan was fixed. They follow once a person has settled it. */
  readonly later?: readonly [string, ...string[]];
  readonly fields: Readonly<Record<string, FieldRule>>;
};

/** An activity whose record type exists today, and what it is to write. */
export type Writing = {
  readonly activity: ElementId;
  readonly writes: readonly [Write, ...Write[]];
  readonly inputs: readonly [InputRule, ...InputRule[]];
  /** A record type it is to read that exists and that no program can read yet, and what it does meanwhile. */
  readonly unread?: readonly { readonly record: RecordHandle; readonly says: string }[];
  /** What a person can look at to see that it is done. */
  readonly done: string;
  /** What of its document still has no record, and the type that would hold it. */
  readonly waits?: readonly { readonly type: string; readonly says: string }[];
};

/** An activity left out, because what it makes is no record of ours today. */
export type Left = {
  readonly activity: ElementId;
  readonly because: "no record type yet" | "worked out from other records";
  /** The record type that would hold it, for the first reason. */
  readonly type?: string;
  readonly says: string;
};

export type ProcessWriting = { readonly writes: readonly Writing[]; readonly left: readonly Left[] };
