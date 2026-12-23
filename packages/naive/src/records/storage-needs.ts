// What a record type needs from storage, what a store provides, and whether the store can hold the type (EE-486,
// docs/master/B7-ownership-and-master-records/storage-needs.md). A record type declares its needs in its module:
// volume, the record types it must change together with in one act, numbering, and the fields it is looked up by. A type
// that declares none takes its data category's defaults. A store is a module that states what it provides. `fits` compares the two. Every
// function here is pure: asking twice gives the same answer, and nothing is written.
//
// The three computed needs (lookup, large content, erasable) are not built: a store states them, and `fits` does not
// compare them yet.
import type { RecordType } from "./record-type.ts";

/** How many records a type expects: up to hundreds, up to tens of thousands, or more. */
export type Volume = "few" | "many" | "stream";
/** Whether a type's records carry a number, and whether that number may have a gap. */
export type Numbering = "none" | "unique" | "gapless";
/** How a store finds a record. A computed need, not compared yet. */
export type Lookup = "by id" | "scan" | "indexed";

/** One way a record type is looked up: an exact match on these fields, asked through `Records.find` (../store/records.ts). */
export interface DeclaredLookup {
  /** One to three fields of the record itself, compared whole and all together. */
  readonly by: readonly [string, ...string[]];
  /** A date field of the record, which says when the thing happened. The answer is then newest first. Left out, it is sorted by id. */
  readonly newestBy?: string;
  /** Whether somebody who knows the person, and has never seen the records, could work out a value. */
  readonly personal: boolean;
}

/** The needs a record type's author declares in its module. Each one left out takes its category's default. */
export interface DeclaredNeeds {
  readonly volume?: Volume;
  /** The record types that must change in one act with this one, named by import. A thunk, so two modules that name
   *  each other can both load. */
  readonly together?: () => readonly NeedsOf[];
  readonly numbering?: Numbering;
  readonly lookups?: readonly DeclaredLookup[];
}

/** What this module reads of a record type's handle. */
export type NeedsOf = Pick<RecordType<string, unknown>, "id" | "data" | "needs">;

/** A record type's declared needs, each one declared or its category's default. No category has a lookup by default. */
export interface Needs {
  readonly volume: Volume;
  readonly together: readonly NeedsOf[];
  readonly numbering: Numbering;
  readonly lookups: readonly DeclaredLookup[];
}

/** The volume each data category takes when its type declares none. A category not here gets no default. */
export const DEFAULT_VOLUME = { master: "few", reference: "few", transactional: "many" } as const satisfies Record<string, Volume>;

/** A record type's needs, declared or default (SN-1), or null when it states none: a type with no category, or with
 *  a category the page gives no default (SN-2). */
export function needsOf(type: NeedsOf): Needs | null {
  const category = type.data;
  if (category !== "master" && category !== "reference" && category !== "transactional") return null;
  const declared = type.needs;
  return {
    volume: declared?.volume ?? DEFAULT_VOLUME[category],
    together: declared?.together?.() ?? [],
    numbering: declared?.numbering ?? "none",
    lookups: declared?.lookups ?? [],
  };
}

const VOLUME_RANK: Record<Volume, number> = { few: 0, many: 1, stream: 2 };
const NUMBERING_RANK: Record<Numbering, number> = { none: 0, unique: 1, gapless: 2 };

/** What a store provides against the six needs, as the page's table states it. */
export interface Provides {
  readonly volume: Volume;
  /** Whether it changes several records in one act. */
  readonly together: boolean;
  readonly numbering: Numbering;
  readonly lookup: Lookup;
  readonly largeContent: boolean;
  readonly erasable: boolean;
}

/** A store: where a box keeps its records. */
export interface Store<Id extends string = string> {
  readonly id: Id;
  readonly provides: Provides;
  /** Whether it takes writes at all. A business folder at rest does not: its states are claims. */
  readonly takesWrites: boolean;
}

/** A store module's one export. */
export const store = <const Id extends string>(spec: Store<Id>): Store<Id> => spec;

/** One need a store does not meet: what the type needs and what the store provides. */
export type Unmet =
  | { readonly need: "volume"; readonly needs: Volume; readonly provides: Volume }
  | { readonly need: "together"; readonly needs: readonly NeedsOf[]; readonly provides: false }
  | { readonly need: "numbering"; readonly needs: Numbering; readonly provides: Numbering };

/** The answer for a record type that states no need: there is nothing to compare. */
export const UNSTATED = "no stated need";

/** Whether a store can hold a record type, by the three declared needs (SN-3, SN-9): "fits", or every need it does
 *  not meet. A type that states no need gets UNSTATED. */
export function fits(type: NeedsOf, where: Store): "fits" | typeof UNSTATED | readonly Unmet[] {
  const needs = needsOf(type);
  if (needs === null) return UNSTATED;
  const has = where.provides;
  const unmet: Unmet[] = [];
  if (VOLUME_RANK[needs.volume] > VOLUME_RANK[has.volume]) unmet.push({ need: "volume", needs: needs.volume, provides: has.volume });
  if (needs.together.length > 0 && !has.together) unmet.push({ need: "together", needs: needs.together, provides: false });
  if (NUMBERING_RANK[needs.numbering] > NUMBERING_RANK[has.numbering]) unmet.push({ need: "numbering", needs: needs.numbering, provides: has.numbering });
  return unmet.length === 0 ? "fits" : unmet;
}

/** Every type that names another under together where the other does not name it back (SN-8). */
export function togetherProblems(types: readonly NeedsOf[]): readonly string[] {
  const problems: string[] = [];
  for (const type of types) {
    for (const other of type.needs?.together?.() ?? []) {
      if (!(other.needs?.together?.() ?? []).includes(type)) {
        problems.push(`${type.id} names ${other.id} under together, and ${other.id} does not name ${type.id} back`);
      }
    }
  }
  return problems;
}

const PLAIN = new Set(["string", "number", "integer", "boolean", "null"]);
/** One field as a JSON Schema states it, whatever other words it uses. */
interface Field { readonly [word: string]: unknown; readonly type?: string | readonly string[]; readonly enum?: readonly unknown[]; readonly format?: string }
const typesOf = (f: Field): readonly string[] => (f.enum ? f.enum.map((v) => (v === null ? "null" : typeof v)) : f.type === undefined ? [] : [f.type].flat());

/** Every declared lookup of a type that its JSON Schema does not allow (SN-10). A field that holds a name, a text a person
 *  wrote or anything confidential is not told apart from an id here: that is for a person to see. */
export function lookupProblems(type: NeedsOf, schema: { readonly properties?: Readonly<Record<string, Field>> }): readonly string[] {
  const problems: string[] = [], lookups = type.needs?.lookups ?? [];
  if (lookups.length > 4) problems.push(`${type.id} declares ${lookups.length} lookups, and four is the most`);
  const taken = new Set<string>();
  for (const { by, newestBy, personal } of lookups) {
    const say = (why: string) => problems.push(`${type.id} is looked up by ${by.join(" and ")}: ${why}`);
    const fields = [...new Set(by)].toSorted().join(" ");
    if (new Set(by).size < by.length) say("a field is named twice");
    if (by.length > 3) say("three fields are the most");
    if (taken.has(fields)) say("another of its lookups has the same fields");
    taken.add(fields);
    for (const name of new Set(by)) {
      const field = schema.properties?.[name], types = field ? typesOf(field) : [];
      if (!field) say(`its schema has no field ${name}`);
      else if (types.length === 0 || !types.every((t) => PLAIN.has(t))) say(`${name} is not a plain text, number or yes or no in its schema`);
      else if (personal && (field.enum || types.includes("boolean"))) say(`every value of ${name} can be tried, so it cannot be personal`);
    }
    if (newestBy === undefined) continue;
    const date = schema.properties?.[newestBy];
    if (!date || !typesOf(date).includes("string") || (date.format !== "date" && date.format !== "date-time")) say(`${newestBy} is not a date in its schema`);
    if (personal) say(`it is personal, and ${newestBy} would stand beside each value in the open`);
  }
  return problems;
}

/** Where the list of types with no stated need and the types disagree (SN-2): a type that states no need and is not
 *  listed, and a listed id that is not such a type, so the list only shrinks. */
export function unstatedProblems(types: readonly NeedsOf[], listed: readonly string[]): readonly string[] {
  const problems: string[] = [];
  const onList = new Set(listed);
  const unstated = new Set<string>();
  for (const type of types) {
    if (needsOf(type) !== null) continue;
    unstated.add(type.id);
    if (!onList.has(type.id)) problems.push(`${type.id} states no storage need and is not listed: give it a data category with a default, or list it`);
  }
  const known = new Set(types.map((t) => t.id));
  for (const id of listed) {
    if (unstated.has(id)) continue;
    problems.push(known.has(id) ? `${id} is listed but states its needs now: take it off the list` : `${id} is listed but there is no such record type: take it off the list`);
  }
  return problems;
}
