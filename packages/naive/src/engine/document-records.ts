// A document made from the business's own records on Postgres (EE-218, EE-282). The catalog, the sections and the
// renderer are the same as the folder render's (./render-document.ts); what changes is where the records come from.
// Here each section's `from` is resolved to the record types it reads (./document-sources.ts), those types are read
// through the door as one person, and the renderer is handed what it asked for.
//
//   recordsFor(who, kindId)   every record the kind's sections read, as the logical paths the renderer asks for; a
//                             section with a `where` asks the store for its own records (./document-selection.ts)
//   documentFrom(who, kindId) the reading copy, with what it was made of and what is still missing
//
// Nothing here reads a file of the business. A written section and a hole are the document's own passages, which no
// record type holds, so they show as missing until a person writes them; edit mode, where a person types a section
// and a note becomes a record, is not built.

import { Effect } from "effect";
import { Refused } from "../core/effect/errors.ts";
import { readDataModel, venturePaths } from "../records/index.ts";
import type { Kept, Records as RecordsService, Session } from "../store/postgres/records.ts";
import { Records } from "../store/postgres/records.ts";
import { artifactPath, audienceClearances, catalog, firstRung, kind, renderMarkdown, type Kind, type Read, type RenderOptions } from "./documents.ts";
import { isBound, outsideOf, recordModel, refusalOf, selected, selectionOf, subjectOf, type Model, type Subject } from "./document-selection.ts";
import { reads, recordTypesOf, recordPaths, type Section } from "./document-sources.ts";
import type { DocumentCatalog } from "../records/types/records.d.ts";

/** One record a document was made of: where the renderer asked for it, and the exact version it got. */
export type Cited = { readonly path: string; readonly type: string; readonly id: string; readonly n: number };
/** A record as the renderer reads it, with the version it came from kept beside it. */
type Entry = Cited & { readonly body: unknown };
/**
 * Every record a document kind reads whole, the records each section with a `where` selected, by section id, the types
 * this reader has no right to, and the selecting sections they have no right to.
 */
type Gathered = {
  readonly entries: readonly Entry[];
  readonly chosen: ReadonlyMap<string, readonly Entry[]>;
  readonly unreadable: readonly string[];
  readonly closed: readonly string[];
};
/** A document made from records: its reading copy, every version behind it, and the sections no record filled. */
export type Made = {
  readonly markdown: string;
  readonly cited: readonly Cited[];
  /** The ids of the sections that found no record, in the kind's own order. */
  readonly missing: readonly string[];
  /** The ids of the sections this reader has no right to: not empty, but not theirs to see. */
  readonly withheld: readonly string[];
};

/** The path the renderer asks for, for one record of a type: a pattern's `*` is the record's own id. Pure. */
export const pathOf = (pattern: string, id: string): string => pattern.includes("*") ? pattern.replace("*", id) : pattern;

/**
 * Every record the kind's sections read, under the logical paths the renderer asks for. Each record type the kind
 * touches is read once, whole, through the door, so the rights of the person asking decide what comes back.
 *
 * Every type is read inside one transaction, because a document is one statement about the business: read type by
 * type on their own, a copy could be made of two versions that never stood together, and every line of it would cite
 * a real record while the document as a whole said something that was never true.
 *
 * A section with a `where` never reads its type whole: the store selects its records. With no `subject` a section
 * bound to one selects nothing.
 */
export const recordsFor = Effect.fn("recordsFor")(function* (who: Session, kindId: string, c: DocumentCatalog = catalog(), subject: Subject | null = null, model: Model = recordModel()) {
  const k = kind(c, kindId);
  const none: Gathered = { entries: [], chosen: new Map(), unreadable: [], closed: [] };
  if (!k) return none;
  const types = recordPaths();
  const wanted = [...new Set(k.sections.flatMap((s) => (s.from === undefined || s.where !== undefined ? [] : recordTypesOf(s.from, types))))].sort();
  const definitions = new Map(readDataModel().records.map((r) => [r.id, r] as const));
  const records = yield* Records;
  const out: Entry[] = [];
  const chosen = new Map<string, readonly Entry[]>();
  const unreadable: string[] = [];
  const closed: string[] = [];
  /** Puts the records of one type under every path they read as, once each. */
  const place = Effect.fnUntraced(function* (type: string, kinds: readonly Kept[], into: Entry[], seen: Map<string, string>) {
    for (const kept of kinds) {
      for (const pattern of venturePaths(definitions.get(type))) {
        const path = pathOf(pattern, kept.id);
        const already = seen.get(path);
        // A type whose path holds no `*` is one record of the business. Two of them would both answer to that path,
        // and showing either silently would make the document say something nobody can check, so it is refused here.
        if (already !== undefined && already !== kept.id) {
          return yield* new Refused({
            rule: "two-records-at-one-path",
            message: `${type} ${already} and ${type} ${kept.id} both read as ${path}, so the document cannot say which one it is made of`,
          });
        }
        if (already !== undefined) continue;
        seen.set(path, kept.id);
        into.push({ path, type, id: kept.id, n: kept.n, body: kept.value });
      }
    }
  });
  const whole = new Map<string, string>();
  const gather = Effect.gen(function* () {
   for (const type of wanted) {
    if (!venturePaths(definitions.get(type)).length) continue;
    // A reader with no right to a type is not an error in a document: that section is not theirs to see, and the rest
    // of the copy still stands. Any other refusal is the caller's to hear.
    const kinds = yield* records.list(who, type).pipe(Effect.catchTag("Refused", (e) =>
      e.rule === "no-right" ? Effect.sync(() => { unreadable.push(type); return [] as const; }) : Effect.fail(e)));
    yield* place(type, kinds, out, whole);
   }
   for (const s of k.sections) {
    if (s.from === undefined || s.where === undefined) continue;
    const own: Entry[] = [], seen = new Map<string, string>();
    for (const type of recordTypesOf(s.from, types)) {
      const selection = selectionOf(s, type, model);
      if (selection === null) continue;
      const kinds = yield* selected(who, selection, subject).pipe(Effect.catchTag("Refused", (e) =>
        e.rule === "no-right" ? Effect.sync(() => { closed.push(s.id); return [] as const; }) : Effect.fail(e)));
      yield* place(type, kinds, own, seen);
    }
    chosen.set(s.id, own.filter((e) => reads(s.from as string, e.path)));
   }
  });
  yield* records.as(who, gather);
  const found: Gathered = { entries: out, chosen, unreadable, closed };
  return found;
});

/**
 * The subject of one document, or a refusal before any record a section reads is read. The subject is the one party
 * the reading copy's own artifact record names, which is read as the person asking and only when a section is bound to
 * it. With no audience the copy is for everyone the kind is written for.
 *
 * A copy that shows every party's records (EE-659) is never made here: the audience is what the caller of this session
 * says it is, and nothing on the way in says whether the person is one of the business's own.
 */
const subjectFor = Effect.fnUntraced(function* (who: Session, c: DocumentCatalog, k: Kind, model: Model, audience: RenderOptions["audience"]) {
  const records = yield* Records;
  const path = artifactPath(k.id, firstRung(c)?.id ?? "reading-copy", audience?.id);
  const own = !k.sections.some(isBound) ? undefined : (yield* records.only(who, "artifact", { document_kind: k.id }).pipe(Effect.catchTag("Refused", (e) =>
    e.rule === "no-right" ? Effect.succeed([]) : Effect.fail(e)))).find((r) => `artifacts/${r.id}.json` === path);
  const readers = own?.value["readers"];
  const subject = subjectOf(own === undefined ? null : { path, ...(Array.isArray(readers) ? { readers: readers as readonly string[] } : {}) });
  const outside = outsideOf(audienceClearances());
  const refusal = refusalOf(k, subject, audience ? audience.clearance !== "internal" : k.audience.some((a) => outside.includes(a)), outside, model);
  if (refusal !== null) return yield* new Refused(refusal);
  return subject._tag === "Subject" ? subject.subject : null;
});

/**
 * The reading copy of one document, made from the records as they stand. `at` is the date it says it was written on,
 * which the caller reads from the clock. Every version it was made from is named in `cited`, so the copy can be shown
 * again exactly as it was, and a section that found no record is named in `missing` rather than filled in. A section
 * with a `where` that found none owes nothing and is not named. The document's own record and the records it is made of
 * are read in one transaction.
 */
export const documentFrom = Effect.fn("documentFrom")(function* (
  who: Session,
  kindId: string,
  { at, business, from: c = catalog(), ...opts }: { readonly at: string; readonly business?: string; readonly from?: DocumentCatalog } & RenderOptions,
) {
  const model = recordModel();
  const records = yield* Records;
  const { entries, chosen, unreadable, closed } = yield* records.as(who, Effect.gen(function* () {
    const own = kind(c, kindId);
    const subject = own === null ? null : yield* subjectFor(who, c, own, model, opts.audience);
    return yield* recordsFor(who, kindId, c, subject, model);
  }));
  const entriesOf = (s: Section): readonly Entry[] =>
    s.where !== undefined ? chosen.get(s.id) ?? [] : entries.filter((e) => reads(s.from as string, e.path));
  const read: Read = (path, s) => (s === undefined ? entries.filter((e) => reads(path, e.path)) : entriesOf(s)).map((e) => ({ path: e.path, body: e.body }));
  const markdown = renderMarkdown(c, kindId, read, { at, business, ...opts });
  const k = kind(c, kindId);
  const types = recordPaths();
  const bound = (k?.sections ?? []).filter((s) => s.from !== undefined);
  const blank = bound.filter((s) => entriesOf(s).length === 0);
  const hidden = new Set(blank.filter((s) => {
    if (s.where !== undefined) return closed.includes(s.id);
    const of = recordTypesOf(s.from as string, types);
    return of.length > 0 && of.every((t) => unreadable.includes(t));
  }).map((s) => s.id));
  const missing = blank.filter((s) => !hidden.has(s.id) && s.where === undefined).map((s) => s.id);
  const used = new Map(bound.flatMap((s) => entriesOf(s).map((e) => [e.path, e] as const)));
  const cited = [...used.values()].map(({ path, type, id, n }) => ({ path, type, id, n }));
  return { markdown, cited, missing, withheld: [...hidden] } satisfies Made;
});

export type { RecordsService };
