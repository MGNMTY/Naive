// A document made from the business's own records on Postgres (EE-218, EE-282). The catalog, the sections and the
// renderer are the same as the folder render's (./render-document.ts); what changes is where the records come from.
// Here each section's `from` is resolved to the record types it reads (./document-sources.ts), those types are read
// through the door as one person, and the renderer is handed what it asked for.
//
//   recordsFor(who, kindId)   every record the kind's sections read, as the logical paths the renderer asks for
//   documentFrom(who, kindId) the reading copy, with what it was made of and what is still missing
//
// Nothing here reads a file of the business. A written section and a hole are the document's own passages, which no
// record type holds, so they show as missing until a person writes them; edit mode, where a person types a section
// and a note becomes a record, is not built.

import { Effect } from "effect";
import { Refused } from "../core/effect/errors.ts";
import { readDataModel, venturePaths } from "../records/index.ts";
import type { Records as RecordsService, Session } from "../store/postgres/records.ts";
import { Records } from "../store/postgres/records.ts";
import { catalog, kind, renderMarkdown, type Read, type RenderOptions } from "./documents.ts";
import { reads, recordTypesOf, recordPaths } from "./document-sources.ts";
import type { DocumentCatalog } from "../records/types/records.d.ts";

/** One record a document was made of: where the renderer asked for it, and the exact version it got. */
export type Cited = { readonly path: string; readonly type: string; readonly id: string; readonly n: number };
/** A record as the renderer reads it, with the version it came from kept beside it. */
type Entry = Cited & { readonly body: unknown };
/** Every record a document kind reads, and the types this reader has no right to. */
type Gathered = { readonly entries: readonly Entry[]; readonly unreadable: readonly string[] };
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
 */
export const recordsFor = Effect.fn("recordsFor")(function* (who: Session, kindId: string, c: DocumentCatalog = catalog()) {
  const k = kind(c, kindId);
  if (!k) return { entries: [], unreadable: [] } satisfies Gathered;
  const types = recordPaths();
  const wanted = [...new Set(k.sections.flatMap((s) => (s.from === undefined ? [] : recordTypesOf(s.from, types))))].sort();
  const definitions = new Map(readDataModel().records.map((r) => [r.id, r] as const));
  const records = yield* Records;
  const out: Entry[] = [];
  const unreadable: string[] = [];
  const seen = new Map<string, string>();
  const gather = Effect.gen(function* () {
   for (const type of wanted) {
    const patterns = venturePaths(definitions.get(type));
    if (!patterns.length) continue;
    // A reader with no right to a type is not an error in a document: that section is not theirs to see, and the rest
    // of the copy still stands. Any other refusal is the caller's to hear.
    const kinds = yield* records.list(who, type).pipe(Effect.catchTag("Refused", (e) =>
      e.rule === "no-right" ? Effect.sync(() => { unreadable.push(type); return [] as const; }) : Effect.fail(e)));
    for (const kept of kinds) {
      for (const pattern of patterns) {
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
        out.push({ path, type, id: kept.id, n: kept.n, body: kept.value });
      }
    }
   }
  });
  yield* records.as(who, gather);
  const found: Gathered = { entries: out, unreadable };
  return found;
});

/**
 * The reading copy of one document, made from the records as they stand. `at` is the date it says it was written on,
 * which the caller reads from the clock. Every version it was made from is named in `cited`, so the copy can be shown
 * again exactly as it was, and a section that found no record is named in `missing` rather than filled in.
 */
export const documentFrom = Effect.fn("documentFrom")(function* (
  who: Session,
  kindId: string,
  { at, business, ...opts }: { readonly at: string; readonly business?: string } & RenderOptions,
) {
  const c = catalog();
  const { entries, unreadable } = yield* recordsFor(who, kindId, c);
  const read: Read = (path) => entries.filter((e) => reads(path, e.path)).map((e) => ({ path: e.path, body: e.body }));
  const markdown = renderMarkdown(c, kindId, read, { at, business, ...opts });
  const k = kind(c, kindId);
  const types = recordPaths();
  const bound = (k?.sections ?? []).filter((s) => s.from !== undefined);
  const blank = bound.filter((s) => read(s.from as string).length === 0);
  const hidden = new Set(blank.filter((s) => {
    const of = recordTypesOf(s.from as string, types);
    return of.length > 0 && of.every((t) => unreadable.includes(t));
  }).map((s) => s.id));
  const missing = blank.filter((s) => !hidden.has(s.id)).map((s) => s.id);
  const used = new Set(bound.flatMap((s) => read(s.from as string).map((r) => r.path)));
  const cited = entries.filter((e) => used.has(e.path)).map(({ path, type, id, n }) => ({ path, type, id, n }));
  return { markdown, cited, missing, withheld: [...hidden] } satisfies Made;
});

export type { RecordsService };
