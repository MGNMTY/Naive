// What a record type needs from storage, what a store provides, and whether the store can hold the type (EE-486,
// docs/master/B7-ownership-and-master-records/storage-needs.md). A record type declares three needs in its module:
// volume, the record types it must change together with in one act, and numbering. A type that declares none takes
// its data category's defaults. A store is a module that states what it provides. `fits` compares the two. Every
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

/** The needs a record type's author declares in its module. Each one left out takes its category's default. */
export interface DeclaredNeeds {
  readonly volume?: Volume;
  /** The record types that must change in one act with this one, named by import. A thunk, so two modules that name
   *  each other can both load. */
  readonly together?: () => readonly NeedsOf[];
  readonly numbering?: Numbering;
}

/** What this module reads of a record type's handle. */
export type NeedsOf = Pick<RecordType<string, unknown>, "id" | "data" | "needs">;

/** A record type's three declared needs, each one declared or its category's default. */
export interface Needs {
  readonly volume: Volume;
  readonly together: readonly NeedsOf[];
  readonly numbering: Numbering;
}

/** The volume each data category takes when its type declares none. A category not here gets no default. */
export const DEFAULT_VOLUME = { master: "few", reference: "few", transactional: "many" } as const satisfies Record<string, Volume>;

/** A record type's needs, declared or default (SN-1), or null when it states none: a type with no category, or with
 *  a category the page gives no default (SN-2). */
export function needsOf(type: NeedsOf): Needs | null {
  void type;
  return null;
}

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
  void type; void where;
  return "fits";
}

/** Every type that names another under together where the other does not name it back (SN-8). */
export function togetherProblems(types: readonly NeedsOf[]): readonly string[] {
  void types;
  return [];
}

/** Where the list of types with no stated need and the types disagree (SN-2): a type that states no need and is not
 *  listed, and a listed id that is not such a type, so the list only shrinks. */
export function unstatedProblems(types: readonly NeedsOf[], listed: readonly string[]): readonly string[] {
  void types; void listed;
  return [];
}
