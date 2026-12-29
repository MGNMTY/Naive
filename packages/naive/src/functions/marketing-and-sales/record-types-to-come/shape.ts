// The shape of a record type Marketing and Sales asked for. A person agreed each one, and it is built: a type of ours is in
// ../record-types.json, and one the whole business owns is in ../../shared/record-types.json.
// ../record-types-to-come-acceptance-test.ts holds what is built to what is written here.
import type { ElementId } from "../../../core/element-id.ts";
import type { CatalogEntry } from "../../../records/record-catalog.ts";

/** The six answers an input may give (EE-543). A wait and a question to the input's maker both have a time limit. */
export type Answer =
  | { readonly answer: "stop" | "go-on" | "use-another" | "start-again"; readonly says: string }
  | { readonly answer: "wait" | "ask-its-maker"; readonly days: number; readonly says: string };

/** One activity that writes the type, the fields it fills, and what it does while an input it needs is not as it should be. */
export type Writer = {
  readonly activity: ElementId;
  readonly fills: readonly string[];
  /** The records it reads, each by its type. */
  readonly reads: readonly string[];
  readonly missing: Answer;
  readonly notGoodEnough: Answer;
  readonly changed: Answer;
  readonly takenBack: Answer;
};

/** One content of a document in ../document-contents.json, and the fields of this type that would hold it. */
export type Closes = { readonly activity: ElementId; readonly item: string; readonly fields: readonly string[] };

/** A person's yes: who gave it, on which day, and the message that holds it. */
export type Agreement = { readonly who: string; readonly on: string; readonly message: string };
/** The yes to building the types as they were specified then (EE-679). What the agents added after it is in `addedSince`. */
export const AGREED: Agreement = { who: "Torian", on: "2026-12-26", message: "cmsg_01TRojivaFzywKqAKrsycdv8UTuWxUcDJ6F7fvcx6xFwAA" };

export type TypeToCome = {
  /** Set by a person's yes and by nothing else. */
  readonly agreed: Agreement;
  /** What the agents added after that yes, and by which rule. Nobody was asked about it by itself. */
  readonly addedSince?: readonly string[];
  /** Who owns the type, as the data model says it: our function, or null for the whole business. */
  readonly owner: "marketing-and-sales" | null;
  /** The type as its catalog holds it. */
  readonly entry: CatalogEntry;
  /** Why it is a fact the business asserts, and not a document, a part of one or something worked out from other records. */
  readonly aFactBecause: string;
  /** The types nearest to it in the data model, and why none of them can hold it. */
  readonly nearest: readonly { readonly type: string; readonly differs: string }[];
  readonly writers: readonly Writer[];
  readonly closes: readonly Closes[];
  /** References that wait for a type another function or a shared draft brings: left out of the entry until then. */
  readonly waitingRefs: readonly { readonly field: string; readonly to: string }[];
  /** What the December 23 draft of the type held that this one does not, and why. Empty when nothing was dropped, or when there was no draft. */
  readonly dropped: readonly { readonly what: string; readonly why: string }[];
  /** Two test records with made-up values: one just begun, and one filled. */
  readonly examples: readonly [Readonly<Record<string, unknown>>, Readonly<Record<string, unknown>>];
};

/** What a drafted type would have held, once all of it is on fields of a record type that exists. */
export type HeldOn = { readonly type: string; readonly writers: readonly Writer[]; readonly closes: readonly Closes[] };

/** A drafted type that did not become one, and where its contents belong. */
export type NoType = {
  readonly id: string;
  readonly because: string;
  /** Fields the contents are on, each on a record type that exists or that another function brings. */
  readonly insteadOn: readonly { readonly type: string; readonly field: string; readonly holds: string; readonly forActivities: readonly ElementId[] }[];
  /** Who writes those fields and which contents of our documents they hold, for a draft whose whole specification moved to one type. */
  readonly heldOn?: HeldOn;
};
