// Which records a section reads, when it must not read every record of its type (docs/master/builds/section-filter.json).
//
// A section with no `where` reads every record of its type (./document-sources.ts), and a render limits which FIELDS an
// audience sees (./render-document.ts, `levelsOf`). This file limits which RECORDS. Four threads met the gap:
//
//   privacy                 a document for one client must not show another client's records
//   external relationships  a partner program shows only the referral partners
//   customer service        an FAQ shows only the approved, customer-facing knowledge articles
//   human capital           a handbook picks policies by topic
//
// One filter answers all four. A section carries `where`: a list of conditions that must all hold, each one field of
// the record's own columns compared with a fixed value, a list of values, or THE DOCUMENT'S SUBJECT, the one party
// the document is for. The store answers it with `only(who, type, match)` (../store/postgres/records.ts), so the
// database selects and a field kept whole in `rest` is refused there. A render of a business folder asks `keeps`,
// which gives the same answer for one record it has read.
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
// One copy shows every party's records in a bound section: the business's own (EE-659). It is asked for by an audience
// the audience catalog clears as `internal`, it is not sent to anyone, and its record names no reader. `whoseOf` decides
// that and is the only maker of `EveryParty`. Each record is shown under the party it is bound to, and a record whose
// bound field is empty is left out, as it is for every party.
//
// Two shapes were sketched. A keeps the conditions on the section, as here. B names a selection once per record type
// in a list of its own, and a section points at it by name. A was chosen: what a section reads has one owner, the
// section, so a reader of the catalog needs no second place to look and a selection cannot outlive its last section.

import { Effect } from "effect";
import { Refused } from "../core/effect/errors.ts";
import { readDataModel } from "../records/index.ts";
import { type Is, type Kept, Records, type Session } from "../store/postgres/records.ts";
import { shapeOfRecords } from "../store/postgres/shape/all-tables.ts";
import { recordTypesOf, sourceOf, type Section } from "./document-sources.ts";
import type { Kind } from "./documents.ts";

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
/** A section with the three fields above, as the catalog holds it. */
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

/** The path of a `party` record, whose file name is its id. */
const PARTY_PATH = /^parties\/([a-z0-9][a-z0-9-]*)\.json$/;

/**
 * The subject of a document, read from its own record: the one party it lists as its reader. No record, no reader,
 * more than one reader, or a reader that is not a path under `parties/` gives no subject. Pure.
 */
export function subjectOf(record: DocumentRecord | null): SubjectOf {
  if (record === null) return { _tag: "NoSubject", why: "no-document-record" };
  const [reader, ...others] = record.readers ?? [];
  if (reader === undefined) return { _tag: "NoSubject", why: "no-reader" };
  if (others.length > 0) return { _tag: "NoSubject", why: "several-readers" };
  const party = PARTY_PATH.exec(reader)?.[1];
  if (party === undefined) return { _tag: "NoSubject", why: "not-a-party" };
  return { _tag: "Subject", subject: { party, document: record.path } as Subject };
}

declare const staysInside: unique symbol;
/**
 * Every party's records, each shown under its party, for one audience inside the business. Only `whoseOf` makes one,
 * so the right to read them all never comes from a caller either.
 */
export type EveryParty = { readonly audience: string; readonly [staysInside]: true };

/** Whose records the bound sections of one copy show, or why the copy has no answer. */
export type Whose = SubjectOf | { readonly _tag: "EveryParty"; readonly every: EveryParty };

/** What is known of one copy before it is made: the audience it was asked for, and whether it is sent to a party. */
export type Copy = { readonly audience: string | undefined; readonly sent: boolean };

/**
 * Whose records one copy shows (EE-659). A copy whose record names one party shows that party's. A copy for a named
 * audience that the audience catalog clears as `internal` shows every party's, but only when it is not sent and its
 * record names no reader. Every other copy with no subject keeps `NoSubject` and is refused. Pure.
 */
export function whoseOf(subject: SubjectOf, copy: Copy, audiences: readonly AudienceClearance[]): Whose {
  const named = subject._tag === "Subject" || subject.why === "several-readers" || subject.why === "not-a-party";
  const inside = audiences.some((a) => a.id === copy.audience && a.clearance === "internal");
  if (named || copy.sent || copy.audience === undefined || !inside) return subject;
  return { _tag: "EveryParty", every: { audience: copy.audience } as EveryParty };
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

/** Whether a section binds a field to the subject. Pure. */
export const isBound = (s: SelectingSection): boolean => (s.where ?? []).some((c) => "subject" in c);

/** Whether a section states that everyone may see what it reads, and why. Pure. */
export const isOpen = (s: SelectingSection): boolean => s.everyone === true && !!s.because?.trim();

/** How a field of a record type reaches a party: it holds a party's id, or the id of a record that names one. Pure. */
function reachOf(type: string, field: string, model: Model): Reach | null {
  const to = model.refsOf(type).find((r) => r.field === field)?.to;
  if (to === undefined) return null;
  if (to === "party") return { _tag: "Direct" };
  const party = model.refsOf(to).find((r) => r.to === "party" && model.columnsOf(to)?.includes(r.field))?.field;
  return party === undefined ? null : { _tag: "Through", type: to, party };
}

/**
 * What one section selects from one record type it reads, or null when it states no `where` and reads every record.
 * A bound field that reaches no party becomes a condition no record meets, so a broken catalog reads nothing and
 * never everything; `findingsFor` names it. Pure.
 */
export function selectionOf(section: SelectingSection, type: string, model: Model): Selection | null {
  if (section.where === undefined) return null;
  const fixed: { field: string; among: readonly Is[] }[] = [];
  const bound: { field: string; reach: Reach }[] = [];
  for (const c of section.where) {
    if ("is" in c && c.is !== undefined) { fixed.push({ field: c.field, among: [c.is] }); continue; }
    if ("in" in c && c.in !== undefined) { fixed.push({ field: c.field, among: c.in }); continue; }
    const reach = reachOf(type, c.field, model);
    if (reach === null) fixed.push({ field: c.field, among: [] });
    else bound.push({ field: c.field, reach });
  }
  return { type, fixed, bound };
}

/** One question for the store: the match `only(who, type, match)` takes. */
export type Ask = Readonly<Record<string, Is>>;
/** For each relationship record type a selection reaches through, the ids of its records that name the subject. */
export type Related = Readonly<Record<string, readonly string[]>>;

/**
 * The questions that find the relationship records naming the subject, one per type a selection reaches through.
 * They are asked first, inside the same transaction as the rest. Pure.
 */
export function relatedAsks(selection: Selection, subject: Subject): readonly { readonly type: string; readonly match: Ask }[] {
  const through = new Map(selection.bound.flatMap(({ reach }) => (reach._tag === "Through" ? [[reach.type, reach.party] as const] : [])));
  return [...through].map(([type, party]) => ({ type, match: { [party]: subject.party } }));
}

/**
 * Every condition of a selection as a field and the values it may hold. A bound field holds the subject's own id or
 * the related ids, and with no subject it may hold nothing, which is why nothing falls back to every record. Pure.
 */
const allowed = (selection: Selection, subject: Subject | null, related: Related): readonly { readonly field: string; readonly among: readonly Is[] }[] => [
  ...selection.fixed,
  ...selection.bound.map(({ field, reach }) => ({
    field,
    among: subject === null ? [] : reach._tag === "Direct" ? [subject.party] : related[reach.type] ?? [],
  })),
];

/**
 * The questions to ask the store for one selection: one `only` match for each combination of the listed values, with
 * the subject's own id or the related ids in each bound field. The records a section reads are the union of the
 * answers. A selection with a bound field and no subject has no question at all, never every record. Pure.
 */
export function asksOf(selection: Selection, subject: Subject | null, related: Related): readonly Ask[] {
  // Two conditions on one field both hold, so a value the first one ruled out is dropped and never overwrites it.
  return allowed(selection, subject, related).reduce<readonly Ask[]>((asks, { field, among }) =>
    asks.flatMap((ask) => [...new Set(among)].flatMap((is) => (Object.hasOwn(ask, field) && ask[field] !== is ? [] : [{ ...ask, [field]: is }]))), [{}]);
}

const holds = (record: Readonly<Record<string, unknown>>, rules: ReturnType<typeof allowed>): boolean =>
  rules.every(({ field, among }) => among.some((is) => is === (record[field] ?? null)));

/**
 * Whether one record's body is among the records a selection reads: the same answer the store gives, for the render
 * that reads a business folder (./render-document.ts). Pure.
 */
export function keeps(selection: Selection, subject: Subject | null, related: Related, body: unknown): boolean {
  if (body === null || typeof body !== "object" || Array.isArray(body)) return false;
  return holds(body as Readonly<Record<string, unknown>>, allowed(selection, subject, related));
}

/**
 * The same for a copy that shows every party's records: the id each bound field of one record holds, or null when the
 * record breaks a fixed condition or leaves a bound field empty. A selection with no bound field gives an empty list
 * for each record it keeps. Pure.
 */
export function boundTo(selection: Selection, _every: EveryParty, body: unknown): readonly { readonly id: string; readonly reach: Reach }[] | null {
  if (body === null || typeof body !== "object" || Array.isArray(body)) return null;
  const record = body as Readonly<Record<string, unknown>>;
  if (!holds(record, selection.fixed)) return null;
  const ids = selection.bound.flatMap(({ field, reach }) => {
    const id = record[field];
    return typeof id === "string" && id !== "" ? [{ id, reach }] : [];
  });
  return ids.length === selection.bound.length ? ids : null;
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
 * Pure.
 */
export function findingsFor(
  kinds: readonly SelectingKind[],
  model: Model,
  outside: readonly string[],
  about: (type: string) => string | null,
): readonly Finding[] {
  return kinds.flatMap((k) => k.sections.flatMap((s) => {
    const src = sourceOf(s, k.id);
    if (src === null || src.passage) return [];
    const reader = k.audience.filter((a) => outside.includes(a));
    const bound = isBound(s);
    const open = s.everyone === true;
    const types = recordTypesOf(src.from);
    const found = (type: string, rule: Rule, why: string): Finding => ({ document: k.id, section: s.id, type, rule, why });
    const all = types.join(", ");
    const out: Finding[] = [];
    if (open && bound) out.push(found(all, "bound-and-everyone", `the section is bound to the document's subject and open to everyone, and it can only be one`));
    else if (open && !isOpen(s)) out.push(found(all, "everyone-without-a-reason", `the section is open to everyone and gives no reason: a person writes why in because`));
    for (const type of types) {
      const ref = about(type);
      if (reader.length > 0 && src.gathers && ref !== null && !bound && !open)
        out.push(found(type, "unbound-outside-section", `it is written for ${reader.join(", ")} and reads every ${type}, a record type about a party (${ref}), without being tied to the reader or saying why everyone may see it`));
      if (s.where === undefined) continue;
      const columns = model.columnsOf(type);
      if (columns === null) { out.push(found(type, "no-table", `${type} has no table of its own, so the database cannot be asked for some of its records`)); continue; }
      for (const c of s.where) {
        if (!columns.includes(c.field)) out.push(found(type, "kept-whole", `${c.field} is not a column of ${type}, so the database cannot be asked about it`));
        else if ("subject" in c && reachOf(type, c.field, model) === null) out.push(found(type, "subject-field-not-a-party", `${c.field} of ${type} points at neither a party nor a record that names one`));
        else if ("in" in c && c.in?.length === 0) out.push(found(type, "empty-list", `${c.field} is given a list with no value, which no record can match`));
      }
    }
    return out;
  }));
}

/** Why a render is refused before any record is read. */
export type Refusal = { readonly rule: "no-subject" | Rule; readonly message: string };

const NO_SUBJECT: Readonly<Record<Extract<SubjectOf, { readonly _tag: "NoSubject" }>["why"], string>> = {
  "no-document-record": "it has no record of its own yet",
  "no-reader": "its own record lists no reader",
  "several-readers": "its own record lists several readers",
  "not-a-party": "the reader its own record lists is not a party record",
};

/**
 * Whether a render of one kind is refused: a kind with a section bound to the subject and no subject is refused with
 * `no-subject`, unless the copy is the business's own and shows every party's, and a kind with a finding is refused
 * with that finding's rule. Null means the render may go on. Pure.
 */
export function refusalFor(kind: SelectingKind, whose: Whose, findings: readonly Finding[]): Refusal | null {
  const wrong = findings.find((f) => f.document === kind.id);
  if (wrong) return { rule: wrong.rule, message: `${kind.title} cannot be written: its section ${wrong.section} is refused, because ${wrong.why}.` };
  const bound = kind.sections.find(isBound);
  if (bound && whose._tag === "NoSubject")
    return { rule: "no-subject", message: `${kind.title} cannot be written: its section ${bound.id} shows one party's records, and the document names no such party, because ${NO_SUBJECT[whose.why]}.` };
  return null;
}

/** The line a selected section shows when no record matched. It names no party and owes nobody anything. */
export const NONE_LINE = "_None on record._";

/** What a selected section shows when no record matched: left out, or one line. */
export type Empty = { readonly _tag: "Omitted" } | { readonly _tag: "Says"; readonly line: string };

/**
 * What a section with a `where` shows when nothing matched: an optional section is left out, and
 * any other says `NONE_LINE` and is not listed under "Still to prepare", because nothing is owed. Pure.
 */
export function whenEmpty(section: SelectingSection): Empty {
  return section.optional ? { _tag: "Omitted" } : { _tag: "Says", line: NONE_LINE };
}

/** The most questions one section may put to the store. More is refused by name, because each one is a round trip. */
export const ASK_LIMIT = 16;

/**
 * The records one selection reads, asked of the store as one person: the related records first, then one `only` per
 * question, all inside one transaction, and never `list`. Each `only` selects and returns in one statement, so a
 * record cannot change between being chosen and being read. More than `ASK_LIMIT` questions is refused as
 * `too-many-questions`.
 */
export const selected = Effect.fn("selected")(function* (who: Session, selection: Selection, subject: Subject | null) {
  const records = yield* Records;
  return yield* records.as(who, Effect.gen(function* () {
    const related: Record<string, readonly string[]> = {};
    for (const { type, match } of subject === null ? [] : relatedAsks(selection, subject))
      related[type] = (yield* records.only(who, type, match)).map((r) => r.id);
    const asks = asksOf(selection, subject, related);
    if (asks.length > ASK_LIMIT)
      return yield* new Refused({ rule: "too-many-questions", message: `a section asks ${asks.length} questions for its ${selection.type} records, more than ${ASK_LIMIT}`, hint: "Give the section fewer values to match." });
    const found = new Map<string, Kept>();
    for (const ask of asks) for (const r of yield* records.only(who, selection.type, ask)) found.set(r.id, r);
    return [...found.values()];
  }));
});

/** The record types that are a party themselves: the master of outside organizations and persons, and the business's own people. */
export const PARTY_ROOTS: readonly string[] = ["party", "people"];
/** The slice of a record type that says who it is about. */
export type TypeRefs = { readonly id: string; readonly refs?: readonly { readonly field: string; readonly to: string }[] };
/** The slice of an audience that says whether it is outside. */
export type AudienceClearance = { readonly id: string; readonly clearance: string };

/** The audiences outside the business: every one whose clearance is not `internal`. Pure. */
export const outsideOf = (audiences: readonly AudienceClearance[]): readonly string[] =>
  audiences.filter((a) => a.clearance !== "internal").map((a) => a.id);

/**
 * Says, for a record type, the ref that makes it about a party, or null. A root is about itself; a type with a ref to
 * a root is a relationship record; a type with a ref to a relationship record is about that record's party. Pure.
 */
export function aboutParty(records: readonly TypeRefs[], roots: readonly string[] = PARTY_ROOTS): (type: string) => string | null {
  const refs = new Map(records.map((r) => [r.id, r.refs ?? []] as const));
  const direct = (type: string) => (refs.get(type) ?? []).find((f) => roots.includes(f.to));
  const relationship = new Set(records.filter((r) => direct(r.id) !== undefined).map((r) => r.id));
  return (type) => {
    if (roots.includes(type)) return `is ${type}`;
    const d = direct(type);
    if (d) return `${d.field} -> ${d.to}`;
    const r = (refs.get(type) ?? []).find((f) => relationship.has(f.to));
    return r ? `${r.field} -> ${r.to}` : null;
  };
}

/** The real data model and the real tables, as the filter reads them. The tables are worked out on the first ask. */
export function recordModel(records: readonly TypeRefs[] = readDataModel().records as readonly TypeRefs[]): Model {
  const refs = new Map(records.map((r) => [r.id, r.refs ?? []] as const));
  let columns: ReadonlyMap<string, readonly string[]> | undefined;
  return {
    refsOf: (type) => refs.get(type) ?? [],
    columnsOf: (type) => (columns ??= new Map(shapeOfRecords().tables.map((t) => [t.type, t.columns.map((c) => c.field)] as const))).get(type) ?? null,
  };
}

/**
 * The refusal of one render, or null, over the real data model. `outside` is the audiences outside the business and
 * `goesOutside` says whether this copy leaves it: the privacy rule holds for a copy that does, even of a kind written
 * for the business's own people alone, and for a copy that stays only the other rules do. A bound section needs an
 * answer from `whoseOf` either way.
 */
export function refusalOf(kind: SelectingKind, whose: Whose, goesOutside: boolean, outside: readonly string[], model: Model): Refusal | null {
  const named = kind.audience.filter((a) => outside.includes(a));
  const readers = !goesOutside ? [] : named.length > 0 ? named : kind.audience;
  const findings = findingsFor([kind], model, readers, aboutParty(readDataModel().records as readonly TypeRefs[]));
  return refusalFor(kind, whose, findings);
}
