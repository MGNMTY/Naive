// Which records a section reads, when it must not read every record of its type. Proposed and not built: this file
// is the shape, the bodies are empty, and the build record docs/master/builds/section-filter.json lists what the
// owner has not chosen. Until it is built every function here fails with `NotBuilt`, whose message is
// `not built (section-filter)`: a pure function throws it and `selected` fails with it. Nothing calls this file yet,
// so no document changes, and a caller added before the build is told at once instead of reading every record.
//
// Today a section reads every record of its type (./document-sources.ts), and the only limit on a render is the
// clearance of each field for the audience (./render-document.ts, `levelsOf`). Four threads met the same gap:
//
//   privacy                 a document for one client shows every client's records
//   external relationships  a partner program cannot show only the referral partners
//   customer service        an FAQ cannot show only the approved, customer-facing knowledge articles
//   human capital           a handbook cannot pick policies by topic
//
// One filter answers all four. A section carries `where`: a list of conditions that must all hold, each one field of
// the record's own columns compared with a fixed value, a list of values, or THE DOCUMENT'S SUBJECT, the one party
// the document is for. The store answers it with `only(who, type, match)` (../store/postgres/records.ts), so the
// database selects and a field kept whole in `rest` is refused there as it is today.
//
//   { "field": "status", "is": "approved" }                 one fixed value
//   { "field": "audience", "in": ["customer", "public"] }   one of a list of values
//   { "field": "client", "subject": true }                  the party this document is for
//
// Privacy is a rule and not an option. A kind written for someone outside the business, with a section that gathers
// a record type that is about a party, must bind that section to the subject or state `everyone: true` with
// `because`. A render of a kind with a bound section and no subject is refused, and never falls back to every
// record. The subject is read from the document's own record, never from the request that asks for the render: the
// type `Subject` below can only be made by `subjectOf`, so a caller has no way to pass a party it chose itself.
//
// Two shapes were sketched. A keeps the conditions on the section, as here. B names a selection once per record type
// in a list of its own, and a section points at it by name. A is chosen: what a section reads has one owner, the
// section, so a reader of the catalog needs no second place to look and a selection cannot outlive its last section.
// B would let two documents share one selection, which nothing has asked for.
//
// Who is outside and what is about a party are not decided here: ../checks/check-document-exposure.ts reads both
// from the audience catalog and the data model's refs, and `findingsFor` takes them as arguments.

import { Data, Effect } from "effect";
import { type Is, type Kept, Records, type Session } from "../store/postgres/records.ts";
import type { Section } from "./document-sources.ts";
import type { Kind } from "./documents.ts";

/** The open build that fills this file (docs/master/builds/section-filter.json). */
const BUILD = "section-filter";
/**
 * What every body here fails with until the build fills it. The message is `not built (<build>)`, the one failure
 * the step in the root test.ts takes as owed (packages/daedalus/src/testing/owed-by-build.ts). A builder removes each
 * use as it fills a body, and this class with the last one.
 */
export class NotBuilt extends Data.TaggedError("NotBuilt")<{ readonly build: string; readonly message: string }> {}
const notBuilt = (): NotBuilt => new NotBuilt({ build: BUILD, message: `not built (${BUILD})` });

/** One comparison of one of the record's own columns. All the conditions of a section must hold. */
export type Condition =
  | { readonly field: string; readonly is: Is }
  | { readonly field: string; readonly in: readonly Is[] }
  | { readonly field: string; readonly subject: true };

/** What a section may say about which records it reads, beside its `from`. */
export type Selecting = {
  readonly where?: readonly Condition[];
  /** States that every reader of the document may see every record the section gathers. Needs `because`. */
  readonly everyone?: true;
  /** Why everyone may read it, in a sentence a person wrote. */
  readonly because?: string;
};
/** A section as the catalog would hold it once the catalog's schema carries the three fields above. */
export type SelectingSection = Section & Selecting;
/** A document kind whose sections may select. */
export type SelectingKind = Omit<Kind, "sections"> & { readonly sections: readonly SelectingSection[] };

declare const fromTheDocument: unique symbol;
/**
 * The one party a document is for: the id of its `party` record and the document record that names it. Only
 * `subjectOf` makes one, so a subject always comes from a record of the business and never from a request.
 */
export type Subject = { readonly party: string; readonly document: string; readonly [fromTheDocument]: true };

/** The slice of a document's own record that names who it is for: its path and the parties it lists as readers. */
export type DocumentRecord = { readonly path: string; readonly readers?: readonly string[] };

/** A document's subject, or why it has none. */
export type SubjectOf =
  | { readonly _tag: "Subject"; readonly subject: Subject }
  | { readonly _tag: "NoSubject"; readonly why: "no-document-record" | "no-reader" | "several-readers" | "not-a-party" };

/**
 * The subject of a document, read from its own record: the one party it lists as its reader. No record, no reader,
 * more than one reader, or a reader that is not a path under `parties/` gives no subject. Pure. Not built.
 */
export function subjectOf(record: DocumentRecord | null): SubjectOf {
  throw notBuilt();
}

/**
 * How a bound field reaches the subject. `Direct`: the field holds the party's id. `Through`: the field holds the id
 * of a relationship record (a customer, an account, a supplier) whose `party` field holds the party's id.
 */
export type Reach =
  | { readonly _tag: "Direct" }
  | { readonly _tag: "Through"; readonly type: string; readonly party: string };

/** What a section selects from one record type, with every condition resolved against the data model. */
export type Selection = {
  readonly type: string;
  /** Each fixed condition: the field and the values it may hold. `is` is a list of one. */
  readonly fixed: readonly { readonly field: string; readonly among: readonly Is[] }[];
  /** Each condition bound to the subject, and how its field reaches a party. */
  readonly bound: readonly { readonly field: string; readonly reach: Reach }[];
};

/** What the filter reads of the data model: a type's refs, and its own columns, or null when it has no table. */
export type Model = {
  readonly refsOf: (type: string) => readonly { readonly field: string; readonly to: string }[];
  readonly columnsOf: (type: string) => readonly string[] | null;
};

/**
 * What one section selects from one record type it reads, or null when it states no `where` and reads every record
 * as today. Pure. Not built.
 */
export function selectionOf(section: SelectingSection, type: string, model: Model): Selection | null {
  throw notBuilt();
}

/** One question for the store: the match `only(who, type, match)` takes. */
export type Ask = Readonly<Record<string, Is>>;
/** For each relationship record type a selection reaches through, the ids of its records that name the subject. */
export type Related = Readonly<Record<string, readonly string[]>>;

/**
 * The questions that find the relationship records naming the subject, one per type a selection reaches through.
 * They are asked first, inside the same transaction as the rest. Pure. Not built.
 */
export function relatedAsks(selection: Selection, subject: Subject): readonly { readonly type: string; readonly match: Ask }[] {
  throw notBuilt();
}

/**
 * The questions to ask the store for one selection: one `only` match for each combination of the listed values, with
 * the subject's own id or the related ids in each bound field. The records a section reads are the union of the
 * answers. A selection with a bound field and no subject has no question at all, never every record. Pure. Not built.
 */
export function asksOf(selection: Selection, subject: Subject | null, related: Related): readonly Ask[] {
  throw notBuilt();
}

/**
 * Whether one record's body is among the records a selection reads: the same answer the store gives, for the render
 * that reads a business folder (./render-document.ts). Pure. Not built.
 */
export function keeps(selection: Selection, subject: Subject | null, related: Related, body: unknown): boolean {
  throw notBuilt();
}

/** The rules a catalog's selecting sections are held to. */
export type Rule =
  | "unbound-outside-section"
  | "everyone-without-a-reason"
  | "bound-and-everyone"
  | "no-table"
  | "kept-whole"
  | "subject-field-not-a-party"
  | "empty-list";

/** One finding against one section of one kind. */
export type Finding = { readonly document: string; readonly section: string; readonly type: string; readonly rule: Rule; readonly why: string };

/**
 * What is wrong with the selecting sections of a catalog. `outside` is the audiences outside the business and `about`
 * says the ref that makes a record type about a party, both as ../checks/check-document-exposure.ts reads them.
 *
 *   unbound-outside-section     a kind for someone outside gathers a type about a party with no subject and no `everyone`
 *   everyone-without-a-reason   `everyone: true` with no `because`
 *   bound-and-everyone          a section both bound to the subject and open to everyone
 *   no-table                    the record type has no table of its own, so the database cannot be asked
 *   kept-whole                  the field has no column of its own
 *   subject-field-not-a-party   the bound field points at neither a party nor a relationship record
 *   empty-list                  `in` with no value, which would read nothing
 *
 * Pure. Not built.
 */
export function findingsFor(
  kinds: readonly SelectingKind[],
  model: Model,
  outside: readonly string[],
  about: (type: string) => string | null,
): readonly Finding[] {
  throw notBuilt();
}

/** Why a render is refused before any record is read. */
export type Refusal = { readonly rule: "no-subject" | Rule; readonly message: string };

/**
 * Whether a render of one kind is refused: a kind with a section bound to the subject and no subject is refused with
 * `no-subject`, and a kind with a finding is refused with that finding's rule. Null means the render may go on.
 * Pure. Not built.
 */
export function refusalFor(kind: SelectingKind, subject: SubjectOf, findings: readonly Finding[]): Refusal | null {
  throw notBuilt();
}

/** The line a selected section shows when no record matched. It names no party and owes nobody anything. */
export const NONE_LINE = "_None on record._";

/** What a selected section shows when no record matched: left out, or one line. */
export type Empty = { readonly _tag: "Omitted" } | { readonly _tag: "Says"; readonly line: string };

/**
 * What a section with a `where` shows when nothing matched. Proposed: an optional section is left out as today, and
 * any other says `NONE_LINE` and is not listed under "Still to prepare", because nothing is owed. Pure. Not built.
 */
export function whenEmpty(section: SelectingSection): Empty {
  throw notBuilt();
}

/**
 * The records one selection reads, asked of the store as one person: the related records first, then one `only` per
 * question, all inside one transaction, and never `list`. Not built: it fails with `NotBuilt` and asks nothing.
 */
export const selected = Effect.fn("selected")(function* (who: Session, selection: Selection, subject: Subject | null) {
  yield* Records;
  const owed: Effect.Effect<readonly Kept[], NotBuilt> = Effect.fail(notBuilt());
  return yield* owed;
});
