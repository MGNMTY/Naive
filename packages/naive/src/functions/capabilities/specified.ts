// How the specification of an activity that wrote no record before EE-679 is stated. It says what the activity writes,
// from what, and what it does about each thing it reads. A person agrees a specification.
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
import { requestIdFor } from "../../engine/program/request-id.ts";
import { called } from "./activity-parts.ts";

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
  | { readonly set: string | readonly string[] };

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
  /**
   * Whether it is due when everything the activity reads is in order, and who settles that: a rule over what it reads,
   * or a person's no. Said for each record with an `only_when`, and for no other.
   */
  readonly due?: { readonly in_order: boolean; readonly by: "rule" | "person" };
  /** The top-level fields the activity fills, each with where it comes from. */
  readonly fields: Fields;
  /** A record made: the whole of it. A record changed: only the fields that change, laid over the one it reads. Test values, never a real business's. */
  readonly example: Values;
  /** The contents of the activity's row in document-contents.json that this record holds or asks for, counted from 1. */
  readonly closes: readonly number[];
};

/**
 * How one record differs from what is left when everything is in order: not written at all, or written with other values.
 * `write` counts the activity's writes from 0. A record nobody lists is the same as in order.
 */
export type Left =
  | { readonly write: number; readonly not_written: true }
  /** `is` is laid over the example, and `without` names the fields that are not there. */
  | { readonly write: number; readonly is: Values; readonly without?: readonly string[] };

/** It goes on. `leaves` says what differs from a run with everything in order, as records and not as words. */
export type GoOn = { readonly go_on: string; readonly leaves: readonly Left[] };
/** What the activity does about an input that is not there, or not good enough, when it runs. */
export type AtRun = GoOn | { readonly wait: string } | { readonly ask: string };

/** What the activity does about an input that changes, or is taken back, once it is done. */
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
  readonly missing: AtRun;
  /** One whole record that is good enough, as test values, with no field the activity does not need. */
  readonly good: Values;
  /** More good records of the type, for an activity that counts or compares them. They are there in every run on good inputs. */
  readonly also?: readonly Values[];
  /** `when` says what is not good enough, and `like` the fields of one such record, laid over a good one. */
  readonly poor: { readonly when: string; readonly like: Values; readonly then: AtRun };
  readonly changed: Answer;
  readonly taken_back: Answer;
};

/** One run on other inputs. `reads` names what differs, by record type: fields laid over the good record, or null for none. */
export type Try = { readonly when: string; readonly reads: Readonly<Record<string, Values | null>>; readonly leaves: readonly Left[] };

/** What one silent activity is to do. */
export type Specification = {
  /** What stands in the business once it is done, in one sentence. */
  readonly leaves: string;
  readonly writes: readonly [Write, ...Write[]];
  readonly reads: readonly Read[];
  /**
   * Further runs, each with inputs that are all good and say something else. Together with the answers above they show
   * every record that is not due each time both written and not written, and every copied or computed field with a second
   * value, so that an activity that always writes the example is found out.
   */
  readonly tries: readonly Try[];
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
 * `subject` says in a few words what the wanted record is about and names the request with the type, so two activities that
 * want the same thing ask once. `of` is for an activity that asks once for each record: the field that holds the id, and
 * the id in the example.
 */
export const asks = (r: {
  readonly from: string; readonly wants: RecordHandle; readonly subject: string; readonly of?: { readonly field: string; readonly id: string }; readonly saying: string; readonly drawn: readonly string[];
  readonly asked?: string; readonly about: string; readonly basis: readonly string[]; readonly closes: readonly number[];
  readonly one?: string; readonly only_when?: string; readonly due?: NonNullable<Write["due"]>;
}): Write => ({
  record: Request, act: "create", one: r.one ?? `one request for a ${r.wants.id}`,
  ...(r.only_when === undefined ? {} : { only_when: r.only_when }),
  ...(r.due === undefined ? {} : { due: r.due }),
  fields: {
    id: { ...(r.of === undefined ? { set: requestIdFor(r.wants, called(r.wants, r.subject)) } : { computed: [r.of.field], by: `${requestIdFor(r.wants, called(r.wants, r.subject))}, then the id` }) },
    wants: { set: r.wants.id },
    about: r.asked === undefined ? { written: r.drawn, saying: r.saying } : { asked: r.asked },
    from: { set: r.from },
    basis: { computed: r.drawn, by: "the records the words were written from, each as type/id" },
    status: { set: "requested" },
  },
  example: { id: requestIdFor(r.wants, called(r.wants, r.subject, r.of?.id)), wants: r.wants.id, about: r.about, from: r.from, basis: r.basis, status: "requested" },
  closes: r.closes,
});
