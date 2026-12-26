// How the specification of an activity that writes no record today is stated. It says what the activity is to write,
// from what, and what it does about each thing it reads. A person agrees it before the element or its program changes.
//
//   export const writes: Specifications = { "13.1.1.1": { leaves: "...", writes: [...], reads: [...], left: [...] } }
//
// One module per process, `writes.ts` beside its `program.ts`, and ./writes.ts lists them. ./writes-test.ts holds each one
// to the record schemas and to the document register, and ./writes-acceptance-test.ts holds each program to it, which
// fails until the activity is written.
//
// A record has one writer. This function writes its own records, decisions and requests; what another function owns it
// asks for with a request, whose `wants` names the record type, and that function writes it.

import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";

/** Where the value of one field comes from. A field named here is `<record type>.<field path>`. */
export type From =
  /** Taken as it stands. */
  | { readonly copied: string }
  /** Worked out by rule from these fields. */
  | { readonly computed: readonly string[]; readonly by: string }
  /** Words a worker writes from these fields, and from nothing else. */
  | { readonly written: readonly string[]; readonly saying: string }
  /** What a person is asked. */
  | { readonly asked: string }
  /** A value code sets, the same every time. */
  | { readonly set: string };

type Fields = Readonly<Record<string, From>>;
type Values = Readonly<Record<string, unknown>>;

/** One record the activity leaves behind. */
export type Write = {
  readonly record: RecordHandle;
  readonly act: "create" | "modify";
  /** What one record stands for, such as one per process measured. */
  readonly one: string;
  /** Said when the record is not due every time. The activity is then met without one too. */
  readonly only_when?: string;
  /** The top-level fields the activity fills, each with where it comes from. */
  readonly fields: Fields;
  /** A record made: the whole of it. A record changed: only the fields that change, laid over the one it reads. Test values, never a real business's. */
  readonly example: Values;
  /** The contents of the activity's row in document-contents.json that this record holds or asks for, counted from 1. */
  readonly closes: readonly number[];
};

/** What the activity does about an input that is not as it should be. */
export type Answer =
  /** The activity does not open until it is there. */
  | { readonly wait: string }
  /** A person is asked, and the activity waits for the answer. */
  | { readonly ask: string }
  /** It goes on, and what it writes says what was missing. */
  | { readonly go_on: string }
  /** It is judged again and proposes a new version. What becomes of a version a person approved is not settled here. */
  | { readonly propose_again: string }
  /** What was written from it is marked for a person to look at. */
  | { readonly mark: string };

/** One record the activity reads, and what it does when it is missing, not good enough, changed or taken back. */
export type Read = {
  readonly record: RecordHandle;
  /** What it is read for. */
  readonly for: string;
  /** Whether the activity can open without it. An input that is not needed says `go_on` when it is missing. */
  readonly needed: boolean;
  readonly missing: Answer;
  /** One whole record that is good enough, as test values, with no field the activity does not need. */
  readonly good: Values;
  /** `when` says what is not good enough, and `like` the fields of one such record, laid over a good one. */
  readonly poor: { readonly when: string; readonly like: Values; readonly then: Answer };
  readonly changed: Answer;
  readonly taken_back: Answer;
};

/** What one silent activity is to do. */
export type Specification = {
  /** What stands in the business once it is done, in one sentence. */
  readonly leaves: string;
  readonly writes: readonly [Write, ...Write[]];
  readonly reads: readonly Read[];
  /** The contents of its row this specification does not close, and why. */
  readonly left: readonly { readonly contents: readonly number[]; readonly why: string }[];
};
/** The specifications of one process, by the element id of the activity, or of the process itself when it has none. */
export type Specifications = Readonly<Record<string, Specification>>;

/** An activity nobody can specify yet, and the reason. */
export type Unspecified = { readonly activity: string; readonly why: string };

/**
 * A request to the function that owns a record type. `saying` is what the request must say, `drawn` the fields its words
 * rest on, `asked` what a person is asked when no record holds it, and `about` one such request as a test value.
 */
export const asks = (r: {
  readonly from: string; readonly wants: RecordHandle; readonly saying: string; readonly drawn: readonly string[];
  readonly asked?: string; readonly about: string; readonly basis: readonly string[]; readonly closes: readonly number[];
  readonly one?: string; readonly only_when?: string;
}): Write => ({
  record: Request, act: "create", one: r.one ?? `one request for a ${r.wants.id}`,
  ...(r.only_when === undefined ? {} : { only_when: r.only_when }),
  fields: {
    id: { set: "the record type asked for, the element that asks, and what it is about when it asks for more than one" },
    wants: { set: r.wants.id },
    about: r.asked === undefined ? { written: r.drawn, saying: r.saying } : { asked: r.asked },
    from: { set: r.from },
    basis: { computed: r.drawn, by: "the records the words were written from, each as type/id" },
    status: { set: "requested" },
  },
  example: { id: `${r.wants.id}-for-${r.from.replaceAll(".", "-")}`, wants: r.wants.id, about: r.about, from: r.from, basis: r.basis, status: "requested" },
  closes: r.closes,
});
