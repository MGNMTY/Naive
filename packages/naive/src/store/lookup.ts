// What a lookup by a declared field means (EE-486), once for every adapter of `Records` (records.ts): which declaration
// answers a question, when two values are the same, the order of the answer and where a page ends. The folder adapter
// compares these texts, and the timeline adapter keeps a keyed hash of them. Pure, but for reading the records of a page.

import { DateTime, Effect, Option } from "effect";
import { asText } from "../core/effect/timeline-host.ts";
import type { DeclaredLookup } from "../records/storage-needs.ts";
import { type Cursor, type Live, type LookedUpType, LookupUndeclared, type Page, type PageAsked, type Values } from "./records.ts";

/** The lookup a type declares for exactly these fields. */
export const lookupOf = (type: LookedUpType, where: Values): DeclaredLookup | LookupUndeclared => {
  const asked = Object.keys(where), lookups = type.needs?.lookups ?? [];
  return lookups.find(({ by }) => by.length === asked.length && by.every((f) => Object.hasOwn(where, f)))
    ?? new LookupUndeclared({ record_type: type.id, asked, declared: lookups.map((l) => l.by) });
};

/** A record's values in a lookup's fields as one text, equal only when every value is, or null when it lacks one or holds a list, an object or nothing there. */
export const textOf = (type: string, { by }: DeclaredLookup, value: Readonly<Record<string, unknown>>): string | null => {
  const held = by.toSorted().map((f) => [f, Object.hasOwn(value, f) ? value[f] : null]);
  return held.every(([, v]) => v !== null && typeof v !== "object") ? JSON.stringify([type, held]) : null;
};

/** The earliest time there is, for a record that has no date where its lookup goes by one: it is found, last of all. */
const NO_DATE = -8.64e15;
/** What a lookup sorts a record by: its date, or one number for all when it goes by none. */
export const dateOf = ({ newestBy }: DeclaredLookup, value: Readonly<Record<string, unknown>>): number => {
  if (newestBy === undefined) return 0;
  const at = value[newestBy];
  return typeof at === "string" ? Option.getOrElse(Option.map(DateTime.make(at), DateTime.toEpochMillis), () => NO_DATE) : NO_DATE;
};

/** Newest first, then by id as SQLite sorts text, so a database can give the page without sorting it. */
export const inOrder = (a: Cursor, b: Cursor): number => b.at - a.at || Buffer.compare(Buffer.from(asText(a.id)), Buffer.from(asText(b.id)));

const RECORDS = 100, MOST = 500, BYTES = 4_000_000;
export const pageSize = ({ limit = RECORDS }: PageAsked): number => (Number.isNaN(limit) ? RECORDS : Math.max(1, Math.min(MOST, Math.floor(limit))));

/** A page of what was found, given one more than it may hold when there is more. A place whose record is not to be given reads as null. */
export const fillPage = Effect.fnUntraced(function* <E, R>(found: readonly Cursor[], size: number, read: (id: string) => Effect.Effect<Live | null, E, R>): Effect.fn.Return<Page, E, R> {
  const records: Live[] = [];
  let bytes = 0, last: Cursor | null = null;
  for (const place of found.slice(0, size)) {
    const record: Live | null = yield* read(place.id);
    if (record !== null) {
      bytes += Buffer.byteLength(JSON.stringify(record.value));
      if (records.length > 0 && bytes > BYTES) return { records, next: last };
      records.push(record);
    }
    last = { at: place.at, id: place.id };
  }
  return { records, next: found.length > size ? last : null };
});
